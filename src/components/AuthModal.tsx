'use client';

import React, { useState } from 'react';
import { X, ShieldCheck, KeyRound, Mail, User, LogOut, Check, Lock } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

export type PlanTier = 'starter' | 'pro' | 'enterprise';
export type AuthFlowMode = 'signin' | 'signup';

export interface UserProfile {
  signedIn: boolean;
  displayName: string;
  email: string;
  twoFactorEnabled: boolean;
  sessionId?: string;
}

interface StoredAccount {
  email: string;
  password: string;
  displayName: string;
  plan: PlanTier;
  twoFactorEnabled: boolean;
}

const ACCOUNTS_KEY = 'pulsetrade_accounts_v2';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  activePlan: PlanTier;
  initialFlow?: AuthFlowMode;
  preselectedPlan?: PlanTier | null;
  onAuthSuccess: (
    nextUser: UserProfile,
    nextPlan: PlanTier,
    mode: 'signin' | 'signup' | 'demo' | 'update'
  ) => void;
  onSignOut: () => void;
}

function readStoredAccounts(): StoredAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredAccounts(accounts: StoredAccount[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

export default function AuthModal({
  isOpen,
  onClose,
  user,
  activePlan,
  initialFlow = 'signin',
  preselectedPlan = null,
  onAuthSuccess,
  onSignOut,
}: AuthModalProps) {
  const { t } = usePreferences();

  const [flow, setFlow] = useState<AuthFlowMode>(initialFlow);
  const [accountTab, setAccountTab] = useState<'profile' | 'security'>('profile');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupPlan, setSignupPlan] = useState<PlanTier>(preselectedPlan || activePlan || 'pro');

  const [editName, setEditName] = useState(user.displayName);
  const [editEmail, setEditEmail] = useState(user.email);
  const [twoFa, setTwoFa] = useState(user.twoFactorEnabled);

  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const planBadgeLabel = (plan: PlanTier) => {
    if (plan === 'enterprise') return t.authModal.planEnterprise;
    if (plan === 'pro') return t.authModal.planPro;
    return t.authModal.planStarter;
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const normalizedEmail = loginEmail.trim().toLowerCase();
    if (!normalizedEmail.includes('@')) {
      setErrorMsg(t.authModal.errInvalidEmail);
      return;
    }

    const accounts = readStoredAccounts();
    const matched = accounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === loginPassword
    );

    if (!matched) {
      setErrorMsg(t.authModal.errInvalidCreds);
      return;
    }

    onAuthSuccess(
      {
        signedIn: true,
        displayName: matched.displayName,
        email: matched.email,
        twoFactorEnabled: matched.twoFactorEnabled,
        sessionId: `ba_live_${Math.random().toString(36).slice(2, 10)}`,
      },
      matched.plan,
      'signin'
    );
    onClose();
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = signupName.trim();
    const normalizedEmail = signupEmail.trim().toLowerCase();

    if (cleanName.length < 2) {
      setErrorMsg(t.authModal.errInvalidName);
      return;
    }
    if (!normalizedEmail.includes('@')) {
      setErrorMsg(t.authModal.errInvalidEmail);
      return;
    }
    if (signupPassword.length < 6) {
      setErrorMsg(t.authModal.errShortPass);
      return;
    }

    const accounts = readStoredAccounts();
    if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
      setErrorMsg(t.authModal.errEmailExists);
      return;
    }

    const nextAccount: StoredAccount = {
      email: normalizedEmail,
      password: signupPassword,
      displayName: cleanName,
      plan: signupPlan,
      twoFactorEnabled: false,
    };
    writeStoredAccounts([...accounts, nextAccount]);

    onAuthSuccess(
      {
        signedIn: true,
        displayName: cleanName,
        email: normalizedEmail,
        twoFactorEnabled: false,
        sessionId: `ba_live_${Math.random().toString(36).slice(2, 10)}`,
      },
      signupPlan,
      'signup'
    );
    onClose();
  };

  const handleDemoLogin = () => {
    onAuthSuccess(
      {
        signedIn: true,
        displayName: 'Demo Trader',
        email: 'demo@pulsetrade.app',
        twoFactorEnabled: true,
        sessionId: `ba_demo_${Math.random().toString(36).slice(2, 10)}`,
      },
      'pro',
      'demo'
    );
    onClose();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (editName.trim().length < 2 || !editEmail.includes('@')) {
      setErrorMsg(t.authModal.errProfileInvalid);
      return;
    }

    const accounts = readStoredAccounts();
    const updatedAccounts = accounts.map((acc) =>
      acc.email.toLowerCase() === user.email.toLowerCase()
        ? { ...acc, displayName: editName.trim(), email: editEmail.trim(), twoFactorEnabled: twoFa }
        : acc
    );
    writeStoredAccounts(updatedAccounts);

    onAuthSuccess(
      {
        ...user,
        signedIn: true,
        displayName: editName.trim(),
        email: editEmail.trim(),
        twoFactorEnabled: twoFa,
      },
      activePlan,
      'update'
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {user.signedIn
                ? t.authModal.accountSettings
                : flow === 'signin'
                  ? t.authModal.loginTitle
                  : t.authModal.signupTitle}
            </h3>
            <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              {t.authModal.protocol}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SIGNED OUT FLOW */}
        {!user.signedIn ? (
          <div className="p-5 space-y-4 text-xs">
            {/* Login vs Signup Switcher */}
            <div className="grid grid-cols-2 gap-1 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setFlow('signin');
                  setErrorMsg('');
                }}
                className={`py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  flow === 'signin'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {t.authModal.tabLogin}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlow('signup');
                  setErrorMsg('');
                }}
                className={`py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  flow === 'signup'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {t.authModal.tabSignup}
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-[11px]">
                {errorMsg}
              </div>
            )}

            {flow === 'signin' ? (
              <form onSubmit={handleSignInSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    {t.authModal.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@company.com"
                      required
                      className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    {t.authModal.passwordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={t.authModal.passwordPlaceholder}
                      required
                      className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white font-semibold transition-colors cursor-pointer"
                >
                  {t.authModal.tabLogin}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUpSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    {t.authModal.fullNameLabel}
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder={t.authModal.fullNamePlaceholder}
                      required
                      className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    {t.authModal.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="name@company.com"
                      required
                      className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    {t.authModal.passwordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder={t.authModal.passwordPlaceholder}
                      required
                      className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    {t.authModal.selectPlanLabel}
                  </label>
                  <select
                    value={signupPlan}
                    onChange={(e) => setSignupPlan(e.target.value as PlanTier)}
                    className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  >
                    <option value="starter">{t.authModal.planStarter}</option>
                    <option value="pro">{t.authModal.planPro}</option>
                    <option value="enterprise">{t.authModal.planEnterprise}</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-white font-semibold transition-colors cursor-pointer"
                >
                  {t.authModal.createAccountBtn}
                </button>
              </form>
            )}

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
              <span className="shrink mx-3 text-[10px] uppercase text-zinc-400">
                {t.authModal.orLabel}
              </span>
              <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-medium transition-colors cursor-pointer"
            >
              {t.authModal.instantDemoBtn}
            </button>

            <div className="text-center text-[11px] text-zinc-500 dark:text-zinc-400">
              {flow === 'signin' ? (
                <>
                  {t.authModal.noAccount}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setFlow('signup');
                      setErrorMsg('');
                    }}
                    className="text-zinc-900 dark:text-zinc-100 font-semibold hover:underline cursor-pointer"
                  >
                    {t.authModal.tabSignup}
                  </button>
                </>
              ) : (
                <>
                  {t.authModal.hasAccount}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setFlow('signin');
                      setErrorMsg('');
                    }}
                    className="text-zinc-900 dark:text-zinc-100 font-semibold hover:underline cursor-pointer"
                  >
                    {t.authModal.tabLogin}
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          /* SIGNED IN SETTINGS FLOW */
          <div className="p-5 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-1 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setAccountTab('profile')}
                className={`py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  accountTab === 'profile'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {t.authModal.tabProfile}
              </button>
              <button
                type="button"
                onClick={() => setAccountTab('security')}
                className={`py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  accountTab === 'security'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {t.authModal.tabSecurity}
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-[11px]">
                {errorMsg}
              </div>
            )}

            {accountTab === 'profile' ? (
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    {t.authModal.displayNameLabel}
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    {t.authModal.emailLabel}
                  </label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {t.authModal.subscriptionTier}
                  </span>
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                    {planBadgeLabel(activePlan)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-medium transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {t.authModal.logOutBtn}
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold transition-colors cursor-pointer"
                  >
                    {savedNotice ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                        {t.authModal ? t.common.saved : 'Saved'}
                      </>
                    ) : (
                      t.common.saveChanges
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">
                        {t.authModal.twoFactorTitle}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {t.authModal.twoFactorSub}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !twoFa;
                      setTwoFa(next);
                      onAuthSuccess(
                        { ...user, twoFactorEnabled: next },
                        activePlan,
                        'update'
                      );
                    }}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                      twoFa
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400'
                        : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {twoFa ? t.authModal.enabled : t.authModal.off}
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{t.authModal.sessionIdLabel}</span>
                  </div>
                  <div className="font-mono text-[11px] text-zinc-800 dark:text-zinc-200 break-all">
                    {user.sessionId || 'ba_session_active'}
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold cursor-pointer"
                  >
                    {t.common.done}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
