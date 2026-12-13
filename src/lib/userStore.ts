import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { PriceAlert } from '../components/AlertModal';
import type { Position } from '../components/PortfolioTracker';
import { getFirebaseDb } from './firebase';

export type PlanTier = 'starter' | 'pro' | 'enterprise';

export const DEFAULT_PAPER_CASH = 100000;

export interface CloudUserWorkspace {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  plan: PlanTier;
  planStartedAt?: string | null;
  planExpiresAt?: string | null;
  cashBalance: number;
  positions: Position[];
  watchlist: string[];
  alerts: PriceAlert[];
  selectedSymbol: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
}

export const DEFAULT_STARTER_WATCHLIST: string[] = [
  'BTC',
  'ETH',
  'SOL',
  'NVDA',
  'AAPL',
  'XAUUSD',
  'EURUSD',
  'USDTRY',
  'SPY',
];

function getLocalUserKey(uid: string): string {
  return `pulsetrade_user_${uid}`;
}

function readLocalWorkspace(uid: string): CloudUserWorkspace | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(getLocalUserKey(uid));
    if (!raw) return null;
    return JSON.parse(raw) as CloudUserWorkspace;
  } catch {
    return null;
  }
}

function writeLocalWorkspace(workspace: CloudUserWorkspace) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getLocalUserKey(workspace.uid), JSON.stringify(workspace));
  } catch {
    // ignore storage quota issues
  }
}

export async function loadOrCreateUserWorkspace(
  fbUser: {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
  },
  preferredPlan?: PlanTier
): Promise<{ workspace: CloudUserWorkspace; isNewUser: boolean }> {
  const now = new Date().toISOString();
  const safeEmail = fbUser.email || '';
  const safeName = fbUser.displayName || safeEmail.split('@')[0] || 'Trader';
  const db = getFirebaseDb();

  if (db) {
    try {
      const ref = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data() as Partial<CloudUserWorkspace>;
        const merged: CloudUserWorkspace = {
          uid: fbUser.uid,
          email: safeEmail || data.email || '',
          displayName: safeName || data.displayName || 'Trader',
          photoURL: fbUser.photoURL ?? data.photoURL ?? null,
          plan:
            data.plan === 'starter' || data.plan === 'pro' || data.plan === 'enterprise'
              ? data.plan === 'enterprise'
                ? 'pro'
                : data.plan
              : preferredPlan === 'pro'
                ? 'pro'
                : 'starter',
          planStartedAt: data.planStartedAt ?? null,
          planExpiresAt: data.planExpiresAt ?? null,
          cashBalance:
            typeof data.cashBalance === 'number' && Number.isFinite(data.cashBalance)
              ? data.cashBalance
              : DEFAULT_PAPER_CASH,
          positions: Array.isArray(data.positions) ? data.positions : [],
          watchlist:
            Array.isArray(data.watchlist) && data.watchlist.length > 0
              ? data.watchlist
              : DEFAULT_STARTER_WATCHLIST,
          alerts: Array.isArray(data.alerts) ? data.alerts : [],
          selectedSymbol: data.selectedSymbol || 'BTC',
          createdAt: data.createdAt || now,
          updatedAt: data.updatedAt || now,
          lastLoginAt: now,
        };

        await setDoc(
          ref,
          {
            email: merged.email,
            displayName: merged.displayName,
            photoURL: merged.photoURL,
            lastLoginAt: now,
          },
          { merge: true }
        );
        writeLocalWorkspace(merged);
        return { workspace: merged, isNewUser: false };
      }

      const initialPlan: PlanTier = preferredPlan === 'pro' ? 'pro' : 'starter';
      const proExpiry =
        initialPlan === 'pro'
          ? new Date(Date.now() + 30 * 86400000).toISOString()
          : null;

      const freshWorkspace: CloudUserWorkspace = {
        uid: fbUser.uid,
        email: safeEmail,
        displayName: safeName,
        photoURL: fbUser.photoURL ?? null,
        plan: initialPlan,
        planStartedAt: initialPlan === 'pro' ? now : null,
        planExpiresAt: proExpiry,
        cashBalance: DEFAULT_PAPER_CASH,
        positions: [],
        watchlist: DEFAULT_STARTER_WATCHLIST,
        alerts: [],
        selectedSymbol: 'BTC',
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now,
      };

      await setDoc(ref, freshWorkspace);
      writeLocalWorkspace(freshWorkspace);
      return { workspace: freshWorkspace, isNewUser: true };
    } catch {
      // Fall back gracefully to local per-UID cache if Firestore network/rules fail temporarily
    }
  }

  const cached = readLocalWorkspace(fbUser.uid);
  if (cached) {
    const updatedCached: CloudUserWorkspace = {
      ...cached,
      cashBalance:
        typeof cached.cashBalance === 'number' && Number.isFinite(cached.cashBalance)
          ? cached.cashBalance
          : DEFAULT_PAPER_CASH,
      plan: cached.plan === 'enterprise' ? 'pro' : cached.plan,
      email: safeEmail || cached.email,
      displayName: safeName || cached.displayName,
      photoURL: fbUser.photoURL ?? cached.photoURL,
      lastLoginAt: now,
    };
    writeLocalWorkspace(updatedCached);
    return { workspace: updatedCached, isNewUser: false };
  }

  const fallbackPlan: PlanTier = preferredPlan === 'pro' ? 'pro' : 'starter';
  const fallbackNew: CloudUserWorkspace = {
    uid: fbUser.uid,
    email: safeEmail,
    displayName: safeName,
    photoURL: fbUser.photoURL ?? null,
    plan: fallbackPlan,
    planStartedAt: fallbackPlan === 'pro' ? now : null,
    planExpiresAt:
      fallbackPlan === 'pro' ? new Date(Date.now() + 30 * 86400000).toISOString() : null,
    cashBalance: DEFAULT_PAPER_CASH,
    positions: [],
    watchlist: DEFAULT_STARTER_WATCHLIST,
    alerts: [],
    selectedSymbol: 'BTC',
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
  };
  writeLocalWorkspace(fallbackNew);
  return { workspace: fallbackNew, isNewUser: true };
}

export async function saveUserWorkspace(
  uid: string,
  patch: Partial<Omit<CloudUserWorkspace, 'uid' | 'createdAt'>>
): Promise<void> {
  if (!uid) return;
  const now = new Date().toISOString();

  const existing = readLocalWorkspace(uid);
  if (existing) {
    writeLocalWorkspace({
      ...existing,
      ...patch,
      updatedAt: now,
    });
  }

  const db = getFirebaseDb();
  if (!db) return;

  try {
    const ref = doc(db, 'users', uid);
    await setDoc(
      ref,
      {
        ...patch,
        updatedAt: now,
      },
      { merge: true }
    );
  } catch {
    // Keep offline local cache consistent
  }
}
