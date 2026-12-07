import {useState} from 'react';
import type {FormEvent} from 'react';
import {AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck} from 'lucide-react';
import type {TranslationDict} from '../i18n';
import {apiFetch} from '../lib/api';
import type {UserProfile} from '../types';
import {ASXAR_LOGO_PATH} from './TopBar';

interface AuthScreenProps {
  t: TranslationDict;
  onAuthenticated: (token: string, user: UserProfile) => void;
}

export default function AuthScreen({t, onAuthenticated}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg(t.auth.errInvalidEmail);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(t.auth.errShortPassword);
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: cleanEmail, password}),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.errorCode === 'EMAIL_EXISTS') {
          setErrorMsg(t.auth.errEmailExists);
        } else if (data?.errorCode === 'INVALID_CREDENTIALS') {
          setErrorMsg(t.auth.errInvalidCreds);
        } else if (data?.errorCode === 'INVALID_EMAIL') {
          setErrorMsg(t.auth.errInvalidEmail);
        } else if (data?.errorCode === 'INVALID_PASSWORD') {
          setErrorMsg(t.auth.errShortPassword);
        } else {
          setErrorMsg(t.auth.errGeneric);
        }
        return;
      }

      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg(t.auth.errGeneric);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left showcase column */}
        <section className="flex flex-col justify-between rounded-2xl bg-slate-950 p-6 text-white sm:p-10 lg:col-span-6 border border-slate-800">
          <div>
            <div className="flex items-center gap-5">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-blue-500/40 sm:h-28 sm:w-28">
                <img
                  src={ASXAR_LOGO_PATH}
                  alt="ASXAR Password Vault"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-medium text-blue-400">{t.tagline}</p>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl text-balance">
                  {t.auth.heroTitle}
                </h1>
              </div>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-slate-300 sm:text-base">
              {t.auth.heroSubtitle}
            </p>
          </div>

          <div className="mt-8 divide-y divide-slate-800/80 border-t border-slate-800/80">
            <div className="flex items-start gap-3.5 py-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">{t.auth.feature1Title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  {t.auth.feature1Desc}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 py-4">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">{t.auth.feature2Title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  {t.auth.feature2Desc}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 pt-4">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">{t.auth.feature3Title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  {t.auth.feature3Desc}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right authentication form column */}
        <section className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t.auth.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t.auth.registerTab}
            </button>
          </div>

          <div className="mt-7">
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              {mode === 'login' ? t.auth.loginTitle : t.auth.registerTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {mode === 'login' ? t.auth.loginDesc : t.auth.registerDesc}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                {t.auth.emailLabel}
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                {t.auth.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-11 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.vault.hide : t.vault.show}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>
                {loading
                  ? t.auth.submitting
                  : mode === 'login'
                    ? t.auth.submitLogin
                    : t.auth.submitRegister}
              </span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-center dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErrorMsg('');
              }}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
            >
              {mode === 'login' ? t.auth.switchToRegister : t.auth.switchToLogin}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
