'use client';

import React, { useState, useEffect } from 'react';
import { X, Check, LogOut } from 'lucide-react';

export interface UserProfile {
  displayName: string;
  email: string;
  signedIn: boolean;
  twoFactorEnabled: boolean;
}

export type PlanTier = 'starter' | 'pro' | 'enterprise';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  activePlan: PlanTier;
  onUpdateUser: (next: UserProfile) => void;
}

const PLAN_LABELS: Record<PlanTier, string> = {
  starter: 'STARTER FREE',
  pro: 'PRO TRADER',
  enterprise: 'B2B ENTERPRISE',
};

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  activePlan,
  onUpdateUser,
}) => {
  const [mode, setMode] = useState<'profile' | 'security'>('profile');
  const [authFlow, setAuthFlow] = useState<'signin' | 'signup'>('signin');
  const [userName, setUserName] = useState(user.displayName);
  const [userEmail, setUserEmail] = useState(user.email);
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

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userEmail.includes('@')) {
      setAuthError('Please enter a valid name and email address.');
      return;
    }
    setAuthError(null);
    onUpdateUser({
      ...user,
      displayName: userName.trim(),
      email: userEmail.trim(),
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  const handleSignInOrUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }
    const resolvedName =
      authFlow === 'signup'
        ? userName.trim() || userEmail.split('@')[0]
        : userName.trim() || userEmail.split('@')[0];

    setAuthError(null);
    onUpdateUser({
      ...user,
      displayName: resolvedName,
      email: userEmail.trim(),
      signedIn: true,
    });
    setPassword('');
    onClose();
  };

  const handleSignOut = () => {
    onUpdateUser({
      ...user,
      signedIn: false,
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#141417] border border-zinc-800 rounded-xl w-full max-w-sm p-5 shadow-2xl animate-scaleUp"
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">
              {user.signedIn ? 'Account Settings' : 'Sign In to PulseTrade'}
            </h3>
            <span className="text-[11px] text-zinc-400 font-mono">BetterAuth Session Protocol</span>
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
                  authFlow === 'signin' ? 'bg-zinc-800 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthFlow('signup');
                  setAuthError(null);
                }}
                className={`flex-1 py-1 rounded transition text-[11px] ${
                  authFlow === 'signup' ? 'bg-zinc-800 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSignInOrUp} className="space-y-3 text-xs">
              {authFlow === 'signup' && (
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
              )}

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
                <p className="text-rose-400 text-[11px] font-mono">{authError}</p>
              )}

              <div className="pt-1 flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-1.5 px-3 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium transition"
                >
                  {authFlow === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="flex bg-zinc-900 border border-zinc-800/80 p-0.5 rounded-lg text-xs mb-4">
              <button
                type="button"
                onClick={() => setMode('profile')}
                className={`flex-1 py-1 rounded transition text-[11px] ${
                  mode === 'profile' ? 'bg-zinc-800 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => setMode('security')}
                className={`flex-1 py-1 rounded transition text-[11px] ${
                  mode === 'security' ? 'bg-zinc-800 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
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
                  <span className="font-mono text-emerald-400 font-medium">{PLAN_LABELS[activePlan]}</span>
                </div>

                {authError && (
                  <p className="text-rose-400 text-[11px] font-mono">{authError}</p>
                )}

                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="py-1.5 px-3 rounded-lg border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 transition inline-flex items-center gap-1"
                    title="Sign out"
                  >
                    <LogOut size={12} />
                    <span>Sign Out</span>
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
                    <span className="text-white block font-medium">Two-Factor Authentication</span>
                    <span className="text-zinc-400 text-[10px]">TOTP Authenticator</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateUser({
                        ...user,
                        twoFactorEnabled: !user.twoFactorEnabled,
                      })
                    }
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
                  <span className="text-zinc-400 block text-[10px] uppercase font-mono">BetterAuth Session ID</span>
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
