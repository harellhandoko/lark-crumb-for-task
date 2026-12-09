import { FormEvent, useEffect, useState } from 'react';
import { Eye, EyeOff, LogOut, ShieldCheck, X } from 'lucide-react';
import { PublicUser, UserAccount, UserRole } from '../types';
import { loginAccount, registerAccount } from '../utils/auth';

type AuthMode = 'signin' | 'register';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthMode;
  currentUser: PublicUser | null;
  onClose: () => void;
  onAuthSuccess: (user: PublicUser, updatedAccounts?: UserAccount[]) => void;
  onSignOut: () => void;
  onOpenAdminPage: () => void;
  onOpenOrders: () => void;
}

export function AuthModal({
  isOpen,
  initialMode = 'signin',
  currentUser,
  onClose,
  onAuthSuccess,
  onSignOut,
  onOpenAdminPage,
  onOpenOrders,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [role, setRole] = useState<UserRole>('user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setError('');
    setPassword('');
    setConfirmPassword('');
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setIsSubmitting(true);
      const res = await registerAccount({ name, email, password, role });
      setIsSubmitting(false);

      if (!res.ok) {
        setError('error' in res ? res.error : 'Unable to register account.');
        return;
      }
      onAuthSuccess(res.user, res.accounts);
      onClose();
      return;
    }

    setIsSubmitting(true);
    const res = await loginAccount({ email, password });
    setIsSubmitting(false);

    if (!res.ok) {
      setError('error' in res ? res.error : 'Unable to sign in.');
      return;
    }
    onAuthSuccess(res.user);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-canvas border border-hairline rounded-sm shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 h-16 flex items-center justify-between border-b border-hairline">
          <h2 id="auth-modal-title" className="font-serif text-2xl font-medium text-ink">
            {currentUser ? 'Account' : mode === 'signin' ? 'Sign In' : 'Create Account'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-10 h-10 flex items-center justify-center text-muted hover:text-ink transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentUser ? (
          <div className="p-6 space-y-6">
            <div className="p-5 bg-surface border border-hairline rounded-sm">
              <p className="text-xs text-muted tracking-wide">
                {currentUser.role === 'admin' ? 'Bakery Admin Account' : 'Customer Account'} · Since{' '}
                {currentUser.createdAt}
              </p>
              <p className="font-serif text-2xl font-medium text-ink mt-1">
                {currentUser.name}
              </p>
              <p className="text-sm text-muted mt-0.5">{currentUser.email}</p>
            </div>

            <div className="space-y-2.5">
              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdminPage();
                  }}
                  className="w-full min-h-[44px] px-5 py-2.5 bg-pine hover:bg-pine-hover text-white text-sm font-medium rounded-sm transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Open Admin Management</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrders();
                }}
                className="w-full min-h-[42px] px-5 py-2 border border-hairline hover:bg-surface text-ink text-sm font-medium rounded-sm transition-colors duration-150 cursor-pointer"
              >
                View Your Orders
              </button>

              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="w-full min-h-[42px] px-5 py-2 border border-hairline hover:bg-surface text-muted hover:text-ink text-sm font-medium rounded-sm transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            {/* Segmented Mode Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-surface rounded-sm mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  mode === 'signin'
                    ? 'bg-canvas text-ink shadow-xs'
                    : 'text-muted hover:text-ink'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-canvas text-ink shadow-xs'
                    : 'text-muted hover:text-ink'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <span className="block text-xs font-medium text-ink mb-1.5">
                      Account Type
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole('user')}
                        className={`min-h-[40px] px-3 py-2 text-xs rounded-sm border transition-colors duration-150 cursor-pointer ${
                          role === 'user'
                            ? 'border-pine bg-pine/5 text-ink font-medium'
                            : 'border-hairline text-muted hover:text-ink'
                        }`}
                      >
                        Customer
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('admin')}
                        className={`min-h-[40px] px-3 py-2 text-xs rounded-sm border transition-colors duration-150 cursor-pointer ${
                          role === 'admin'
                            ? 'border-pine bg-pine/5 text-ink font-medium'
                            : 'border-hairline text-muted hover:text-ink'
                        }`}
                      >
                        Admin / Staff
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="auth-name" className="block text-xs font-medium text-ink mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Clara Lindqvist"
                      autoComplete="name"
                      className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-ink mb-1.5">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-ink mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    className="w-full min-h-[42px] pl-3.5 pr-11 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-confirm" className="block text-xs font-medium text-ink mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-canvas border border-hairline rounded-sm text-ink placeholder:text-muted/60 focus:outline-2 focus:outline-pine"
                  />
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[44px] px-6 py-2.5 bg-pine hover:bg-pine-hover disabled:opacity-60 text-white text-sm font-medium rounded-sm transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-pine focus-visible:outline-offset-2"
              >
                {isSubmitting
                  ? 'Please wait...'
                  : mode === 'signin'
                  ? 'Sign In'
                  : role === 'admin'
                  ? 'Create Admin Account'
                  : 'Create Customer Account'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
