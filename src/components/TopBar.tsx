import {useRef} from 'react';
import {LogOut, Moon, Sun} from 'lucide-react';
import type {TranslationDict} from '../i18n';
import type {Language, UserProfile} from '../types';
import PWAInstallButton from './PWAInstallButton';

export const ASXAR_LOGO_PATH = '/assets/aistudio/_________________ASXAR_Password_06b87e95.png';

interface TopBarProps {
  t: TranslationDict;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  user: UserProfile | null;
  activeView: 'app' | 'admin';
  onOpenUpgrade: () => void;
  onLogout: () => void;
  onTriggerAdmin: () => void;
  onBackToApp: () => void;
}

const LANGUAGES: Array<{code: Language; label: string}> = [
  {code: 'uz', label: 'UZ'},
  {code: 'ru', label: 'RU'},
  {code: 'en', label: 'EN'},
];

export default function TopBar({
  t,
  lang,
  onChangeLang,
  darkMode,
  onToggleDark,
  user,
  activeView,
  onOpenUpgrade,
  onLogout,
  onTriggerAdmin,
  onBackToApp,
}: TopBarProps) {
  const tapTimesRef = useRef<number[]>([]);

  const handleWordmarkTap = () => {
    const now = Date.now();
    const recent = tapTimesRef.current.filter((ts) => now - ts < 1600);
    recent.push(now);
    tapTimesRef.current = recent;
    if (recent.length >= 3) {
      tapTimesRef.current = [];
      onTriggerAdmin();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand mark with secret 3-tap black ASXAR wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={activeView === 'admin' ? onBackToApp : undefined}
            className="h-9 w-9 overflow-hidden rounded-xl bg-slate-950 ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
            aria-label="ASXAR"
          >
            <img
              src={ASXAR_LOGO_PATH}
              alt="ASXAR"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </button>

          <button
            type="button"
            onClick={handleWordmarkTap}
            className="font-display text-xl font-extrabold tracking-tight text-black dark:text-white select-none whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1"
          >
            {t.appName}
          </button>
        </div>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          {activeView === 'admin' ? (
            <button
              type="button"
              onClick={onBackToApp}
              className="hover:text-slate-950 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.admin.backToApp}
            </button>
          ) : user ? (
            <>
              <span className="text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                {t.navVault}
              </span>
              {user.maxSlots < 100 && (
                <button
                  type="button"
                  onClick={onOpenUpgrade}
                  className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.navUpgrade}
                </button>
              )}
            </>
          ) : (
            <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
              {t.tagline}
            </span>
          )}
        </nav>

        {/* Zone 3: Install button, Language selector, Dark mode toggle & primary action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton t={t} />
          <div
            className="flex items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="Language"
          >
            {LANGUAGES.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLang(item.code)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? t.lightModeLabel : t.darkModeLabel}
            title={darkMode ? t.lightModeLabel : t.darkModeLabel}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user && activeView === 'app' && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.signOut}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
