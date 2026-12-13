'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  X,
  ShieldCheck,
  LogOut,
  Check,
  Cloud,
  AlertCircle,
  Loader2,
  User as UserIcon,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { BrandMark } from './BrandLogo';

export type PlanTier = 'starter' | 'pro' | 'enterprise';
export type AuthFlowMode = 'signin' | 'signup';

export interface UserProfile {
  signedIn: boolean;
  uid?: string;
  displayName: string;
  email: string;
  photoURL?: string | null;
  twoFactorEnabled: boolean;
  cloudSynced?: boolean;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  activePlan: PlanTier;
  initialFlow?: AuthFlowMode;
  preselectedPlan?: PlanTier | null;
  onGoogleSignIn: (preferredPlan?: PlanTier) => Promise<void>;
  onChangePlan?: (plan: PlanTier) => void;
  onSignOut: () => void;
}

export function GoogleLogoSvg({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export default function AuthModal({
  isOpen,
  onClose,
  user,
  activePlan,
  initialFlow = 'signin',
  preselectedPlan = null,
  onGoogleSignIn,
  onChangePlan,
  onSignOut,
}: AuthModalProps) {
  const { t } = usePreferences();

  const [selectedPlan, setSelectedPlan] = useState<PlanTier>(
    preselectedPlan || activePlan || 'starter'
  );
  const [accountTab, setAccountTab] = useState<'profile' | 'security'>('profile');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const planBadgeLabel = (plan: PlanTier) => {
    if (plan === 'enterprise') return t.authModal.planEnterprise;
    if (plan === 'pro') return t.authModal.planPro;
    return t.authModal.planStarter;
  };

  const handleGoogleClick = async () => {
    if (isSubmitting) return;
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await onGoogleSignIn(selectedPlan);
      onClose();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : err instanceof Error
          ? err.message
          : '';
      if (
        code.includes('popup-closed-by-user') ||
        code.includes('cancelled-popup-request')
      ) {
        setErrorMsg(t.authModal.errPopupClosed);
      } else if (code.includes('operation-not-allowed')) {
        setErrorMsg(t.authModal.errGoogleDisabled);
      } else if (code.includes('unauthorized-domain')) {
        setErrorMsg(t.authModal.errUnauthorizedDomain);
      } else if (code === 'FIREBASE_NOT_CONFIGURED') {
        setErrorMsg(t.authModal.firebaseSetupDesc);
      } else {
        setErrorMsg(t.authModal.errAuthFailed);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const initials =
    user.displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'PT';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {user.signedIn
                  ? t.authModal.accountSettings
                  : initialFlow === 'signup'
                  ? t.authModal.signupTitle
                  : t.authModal.loginTitle}
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                {t.authModal.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SIGNED OUT FLOW: GOOGLE-ONLY OAUTH */}
        {!user.signedIn ? (
          <div className="p-5 space-y-4 text-xs">
            {!isFirebaseConfigured && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.authModal.firebaseSetupTitle}</span>
                </div>
                <p className="text-[11px] opacity-90 leading-relaxed">
                  {t.authModal.firebaseSetupDesc}
                </p>
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-[11px]">
                {errorMsg}
              </div>
            )}

            {/* Plan Picker (if signing up or choosing starting plan) */}
            {(initialFlow === 'signup' || preselectedPlan !== null) && (
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                  {t.authModal.selectPlanLabel}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['starter', 'pro', 'enterprise'] as PlanTier[]).map((p) => {
                    const active = selectedPlan === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSelectedPlan(p)}
                        className={`py-2 px-2 rounded-lg text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-900 dark:border-zinc-100'
                            : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        {planBadgeLabel(p)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Official Google Sign-In / Sign-Up Button */}
            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={isSubmitting || !isFirebaseConfigured}
              className="w-full h-11 px-4 rounded-xl bg-white dark:bg-zinc-100 text-zinc-900 hover:bg-zinc-50 dark:hover:bg-white border border-zinc-300 dark:border-zinc-200 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-zinc-600" />
                  <span>{t.authModal.signingIn}</span>
                </>
              ) : (
                <>
                  <GoogleLogoSvg className="w-4 h-4 shrink-0" />
                  <span>
                    {initialFlow === 'signup'
                      ? t.authModal.signupWithGoogle
                      : t.authModal.continueWithGoogle}
                  </span>
                </>
              )}
            </button>

            {/* Personal Account Security Guarantees */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t.authModal.securityNote}
              </p>
              <ul className="space-y-1.5 text-[11px] text-zinc-700 dark:text-zinc-300">
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{t.authModal.guarantee1}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{t.authModal.guarantee2}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{t.authModal.guarantee3}</span>
                </li>
              </ul>
            </div>
          </div>
        ) : (
          /* SIGNED IN ACCOUNT WORKSPACE VIEW */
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

            {accountTab === 'profile' ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                  {user.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt={user.displayName}
                      width={44}
                      height={44}
                      unoptimized
                      className="w-11 h-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center font-bold text-sm">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">
                        {user.displayName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                        <ShieldCheck className="w-3 h-3" />
                        {t.authModal.googleVerified}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                      {user.email}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                    <Cloud className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{t.authModal.cloudSyncTitle}</span>
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {t.authModal.cloudSyncActive}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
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
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold cursor-pointer"
                  >
                    {t.common.done}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                    {t.authModal.subscriptionTier}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['starter', 'pro', 'enterprise'] as PlanTier[]).map((p) => {
                      const active = activePlan === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => onChangePlan?.(p)}
                          className={`py-2 px-2 rounded-lg text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-900 dark:border-zinc-100'
                              : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                          }`}
                        >
                          {planBadgeLabel(p)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>{t.authModal.accountUidLabel}</span>
                  </div>
                  <div className="font-mono text-[11px] text-zinc-800 dark:text-zinc-200 break-all">
                    {user.uid || 'local-session'}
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
