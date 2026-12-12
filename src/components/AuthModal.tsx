'use client';

import React, { useState, useEffect } from 'react';
import { X, Check, LogOut, Sparkles } from 'lucide-react';

export type PlanTier = 'starter' | 'pro' | 'enterprise';
export type AuthFlowMode = 'signin' | 'signup';

export interface UserProfile {
  displayName: string;
  email: string;
  signedIn: boolean;
  twoFactorEnabled: boolean;
}

interface StoredAccount {
  displayName: string;
  email: string;
  password: string;
  plan: PlanTier;
  twoFactorEnabled: boolean;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  activePlan: PlanTier;
  initialFlow?: AuthFlowMode;
  preselectedPlan?: PlanTier;
  onAuthSuccess: (
    user: UserProfile,
    plan: PlanTier,
    mode: 'signin' | 'signup' | 'demo' | 'update'
  ) => void;
  onSignOut: () => void;
}

const ACCOUNTS_STORAGE_KEY = 'pulsetrade_accounts_v2';

const DEMO_ACCOUNT: StoredAccount = {
  displayName: 'Demo Investor',
  email: 'investor@pulsetrade.ai',
  password: 'demo1234',
  plan: 'pro',
  twoFactorEnabled: true,
};

const PLAN_LABELS: Record<PlanTier, string> = {
  starter: 'STARTER FREE',
  pro: 'PRO TRADER',
  enterprise: 'B2B ENTERPRISE',
};

function readStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    const parsed: StoredAccount[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    const hasDemo = list.some(
      (acc) => acc.email.toLowerCase() === DEMO_ACCOUNT.email.toLowerCase()
    );
    if (!hasDemo) {
      const seeded = [DEMO_ACCOUNT, ...list];
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return list;
  } catch {
    return [DEMO_ACCOUNT];
  }
}

function writeStoredAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage errors
  }
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  activePlan,
  initialFlow = 'signin',
  preselectedPlan,
  onAuthSuccess,
  onSignOut,
}) => {
  const [mode, setMode] = useState<'profile' | 'security'>('profile');
  const [authFlow, setAuthFlow] = useState<AuthFlowMode>(initialFlow);
  const [selectedSignupPlan, setSelectedSignupPlan] = useState<PlanTier>(
    preselectedPlan || 'starter'
  );
  const [userName, setUserName] = useState(user.signedIn ? user.displayName : '');
  const [userEmail, setUserEmail] = useState(user.signedIn ? user.email : '');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const emailClean = userEmail.trim().toLowerCase();
    if (!emailClean.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }

    const accounts = readStoredAccounts();
    const matched = accounts.find(
      (acc) => acc.email.toLowerCase() === emailClean && acc.password === password
    );

    if (!matched) {
      setAuthError('Invalid email or password. Try again or create an account.');
      return;
    }

    setAuthError(null);
    onAuthSuccess(
      {
        displayName: matched.displayName,
        email: matched.email,
        signedIn: true,
        twoFactorEnabled: matched.twoFactorEnabled,
      },
      matched.plan,
      'signin'
    );
    setPassword('');
    onClose();
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    const nameClean = userName.trim();
    const emailClean = userEmail.trim();

    if (nameClean.length < 2) {
      setAuthError('Please enter your full name.');
      return;
    }
    if (!emailClean.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    const accounts = readStoredAccounts();
    const exists = accounts.some(
      (acc) => acc.email.toLowerCase() === emailClean.toLowerCase()
    );
    if (exists) {
      setAuthError('An account with this email already exists. Please log in.');
      return;
    }

    const newAccount: StoredAccount = {
      displayName: nameClean,
      email: emailClean,
      password,
      plan: selectedSignupPlan,
      twoFactorEnabled: true,
    };

    writeStoredAccounts([...accounts, newAccount]);
    setAuthError(null);
    onAuthSuccess(
      {
        displayName: newAccount.displayName,
        email: newAccount.email,
        signedIn: true,
        twoFactorEnabled: true,
      },
      selectedSignupPlan,
      'signup'
    );
    setPassword('');
    onClose();
  };

  const handleInstantDemo = () => {
    readStoredAccounts();
    setAuthError(null);
    onAuthSuccess(
      {
        displayName: DEMO_ACCOUNT.displayName,
        email: DEMO_ACCOUNT.email,
        signedIn: true,
        twoFactorEnabled: DEMO_ACCOUNT.twoFactorEnabled,
      },
      DEMO_ACCOUNT.plan,
      'demo'
    );
    onClose();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userEmail.includes('@')) {
      setAuthError('Please enter a valid name and email address.');
      return;
    }

    const accounts = readStoredAccounts();
    const updatedAccounts = accounts.map((acc) =>
      acc.email.toLowerCase() === user.email.toLowerCase()
        ? {
            ...acc,
            displayName: userName.trim(),
            email: userEmail.trim(),
          }
        : acc
    );
    writeStoredAccounts(updatedAccounts);

    setAuthError(null);
    onAuthSuccess(
      {
        ...user,
        displayName: userName.trim(),
        email: userEmail.trim(),
      },
      activePlan,
      'update'
    );
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  const handleToggle2FA = () => {
    const nextTwoFactor = !user.twoFactorEnabled;
    const accounts = readStoredAccounts();
    const updatedAccounts = accounts.map((acc) =>
      acc.email.toLowerCase() === user.email.toLowerCase()
        ? { ...acc, twoFactorEnabled: nextTwoFactor }
        : acc
    );
    writeStoredAccounts(updatedAccounts);

    onAuthSuccess(
      {
        ...user,
        twoFactorEnabled: nextTwoFactor,
      },
      activePlan,
      'update'
    );
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#141417] border border-zinc-800 rounded-xl w-full max-w-sm p-5 shadow-2xl animate-scaleUp"
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">
              {user.signedIn
                ? 'Account Settings'
                : authFlow === 'signin'
                ? 'Log in to PulseTrade'
                : 'Create your PulseTrade account'}
            </h3>
            <span className="text-[11px] text-zinc-400 font-mono">
              BetterAuth Session Protocol
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-1 rounded transition"
          >
            <X size={15} />
          </button>
        </div>

        {!user.signedIn ? (
          <div>
            <div className="flex bg-zinc-900 border border-zinc-800/80 p-0.5 rounded-lg text-xs mb-4">
              <button
                type="button"
                onClick={() => {
                  setAuthFlow('signin');
                  setAuthError(null);
                }}
                className={`flex-1 py-1 rounded transition text-[11px] ${
                  authFlow === 'signin'
                    ? 'bg-zinc-800 text-white font-medium'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthFlow('signup');
                  setAuthError(null);
                }}
                className={`flex-1 py-1 rounded transition text-[11px] ${
                  authFlow === 'signup'
                    ? 'bg-zinc-800 text-white font-medium'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Sign up
              </button>
            </div>

            {authFlow === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-3 text-xs">
                <div>
                  <label className="text-zinc-400 block mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="investor@pulsetrade.ai"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-zinc-600"
                    required
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-zinc-600"
                    required
                  />
                </div>

                {authError && (
                  <p className="text-rose-400 text-[11px] font-mono leading-snug">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium transition"
                >
                  Log in
                </button>

                <div className="relative py-1 flex items-center">
                  <div className="flex-grow border-t border-zinc-800" />
                  <span className="flex-shrink mx-2 text-[10px] font-mono text-zinc-500 uppercase">
                    or
                  </span>
                  <div className="flex-grow border-t border-zinc-800" />
                </div>

                <button
                  type="button"
                  onClick={handleInstantDemo}
                  className="w-full py-2 px-3 rounded-lg border border-zinc-700/80 bg-zinc-900/70 hover:bg-zinc-800 text-zinc-200 font-medium transition flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={13} className="text-emerald-400" />
                  <span>Continue with Instant Demo Account</span>
                </button>

                <p className="text-center text-[11px] text-zinc-400 pt-1">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthFlow('signup');
                      setAuthError(null);
                    }}
                    className="text-white hover:underline font-medium"
                  >
                    Sign up
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="space-y-3 text-xs">
                <div>
                  <label className="text-zinc-400 block mb-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="Ali Tagiyev"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white focus:outline-none focus:border-zinc-600"
                    required
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="you@domain.com"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-zinc-600"
                    required
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Password</label>
                  <input
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-zinc-600"
                    required
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Select Plan</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedSignupPlan('starter')}
                      className={`p-2 rounded-lg border text-left transition ${
                        selectedSignupPlan === 'starter'
                          ? 'bg-zinc-800 border-zinc-400 text-white'
                          : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <span className="font-medium block text-[11px]">Starter</span>
                      <span className="font-mono text-[10px] text-zinc-400">$0/mo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSignupPlan('pro')}
                      className={`p-2 rounded-lg border text-left transition ${
                        selectedSignupPlan === 'pro' || selectedSignupPlan === 'enterprise'
                          ? 'bg-zinc-800 border-zinc-400 text-white'
                          : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <span className="font-medium block text-[11px]">
                        {selectedSignupPlan === 'enterprise' ? 'B2B API' : 'Pro Trader'}
                      </span>
                      <span className="font-mono text-[10px] text-emerald-400">
                        {selectedSignupPlan === 'enterprise' ? '$99/mo' : '$19/mo'}
                      </span>
                    </button>
                  </div>
                </div>

                {authError && (
                  <p className="text-rose-400 text-[11px] font-mono leading-snug">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium transition"
                >
                  Create Account
                </button>

                <p className="text-center text-[11px] text-zinc-400 pt-1">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthFlow('signin');
                      setAuthError(null);
                    }}
                    className="text-white hover:underline font-medium"
                  >
                    Log in
                  </button>
                </p>
              </form>
            )}
          </div>
        ) : (
          <>
            <div className="flex bg-zinc-900 border border-zinc-800/80 p-0.5 rounded-lg text-xs mb-4">
              <button
                type="button"
                onClick={() => setMode('profile')}
                className={`flex-1 py-1 rounded transition text-[11px] ${
                  mode === 'profile'
                    ? 'bg-zinc-800 text-white font-medium'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => setMode('security')}
                className={`flex-1 py-1 rounded transition text-[11px] ${
                  mode === 'security'
                    ? 'bg-zinc-800 text-white font-medium'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Security &amp; 2FA
              </button>
            </div>

            {mode === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
                <div>
                  <label className="text-zinc-400 block mb-1">Display Name</label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white focus:outline-none focus:border-zinc-600"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Email</label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-zinc-600"
                  />
                </div>

                <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-lg p-2.5 flex items-center justify-between">
                  <span className="text-zinc-400">Subscription Tier</span>
                  <span className="font-mono text-emerald-400 font-medium">
                    {PLAN_LABELS[activePlan]}
                  </span>
                </div>

                {authError && (
                  <p className="text-rose-400 text-[11px] font-mono">{authError}</p>
                )}

                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="py-1.5 px-3 rounded-lg border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 transition inline-flex items-center gap-1"
                    title="Log out"
                  >
                    <LogOut size={12} />
                    <span>Log Out</span>
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-1.5 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium transition flex items-center justify-center gap-1"
                  >
                    {savedSuccess ? (
                      <>
                        <Check size={13} />
                        <span>Saved</span>
                      </>
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {mode === 'security' && (
              <div className="space-y-3.5 text-xs">
                <div className="p-3 bg-zinc-900/60 border border-zinc-800/60 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-white block font-medium">
                      Two-Factor Authentication
                    </span>
                    <span className="text-zinc-400 text-[10px]">
                      TOTP Authenticator
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggle2FA}
                    className={`px-2 py-0.5 rounded font-mono text-[10px] transition ${
                      user.twoFactorEnabled
                        ? 'bg-zinc-800 text-emerald-400 font-medium'
                        : 'bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {user.twoFactorEnabled ? 'ENABLED' : 'OFF'}
                  </button>
                </div>

                <div className="p-2.5 bg-zinc-900/40 border border-zinc-800/50 rounded-lg space-y-1">
                  <span className="text-zinc-400 block text-[10px] uppercase font-mono">
                    BetterAuth Session ID
                  </span>
                  <div className="font-mono text-[10px] text-zinc-300 truncate">
                    bt_sess_9f81a74e0d9b4312c8e90a612dfa8b92
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-medium transition"
                >
                  Done
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
