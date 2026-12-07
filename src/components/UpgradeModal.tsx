import {useState} from 'react';
import {Check, Copy, ExternalLink, Send, Shield, X} from 'lucide-react';
import type {TranslationDict} from '../i18n';

interface UpgradeModalProps {
  t: TranslationDict;
  open: boolean;
  userEmail: string;
  onClose: () => void;
}

export default function UpgradeModal({t, open, userEmail, onClose}: UpgradeModalProps) {
  const [copiedField, setCopiedField] = useState<'handle' | 'email' | null>(null);

  if (!open) return null;

  const copyText = async (val: string, field: 'handle' | 'email') => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              {t.upgrade.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.upgrade.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            aria-label={t.upgrade.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Plan comparison */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.upgrade.freeName}
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
              {t.upgrade.freeLimit}
            </div>
            <div className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
              {t.upgrade.freePrice}
            </div>
          </div>

          <div className="rounded-xl border border-blue-600 bg-blue-50/70 p-4 dark:border-blue-500 dark:bg-blue-950/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                {t.upgrade.proName}
              </span>
              <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
              {t.upgrade.proLimit}
            </div>
            <div className="mt-1 text-sm font-bold text-blue-700 dark:text-blue-300 tabular-nums">
              {t.upgrade.proPrice}
            </div>
          </div>
        </div>

        {/* Purchase instructions via @Nox_Ismoilov */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
            {t.upgrade.howToTitle}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {t.upgrade.howToDesc}
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200 pt-3.5 dark:border-slate-800">
            <div className="min-w-0">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.upgrade.yourEmailLabel}
              </div>
              <div className="truncate font-mono text-sm font-semibold text-slate-900 dark:text-white">
                {userEmail}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyText(userEmail, 'email')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedField === 'email' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.upgrade.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.upgrade.copyEmail}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => copyText('@Nox_Ismoilov', 'handle')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            {copiedField === 'handle' ? (
              <>
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t.upgrade.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>
                  {t.upgrade.copyHandle} ({t.upgrade.telegramHandle})
                </span>
              </>
            )}
          </button>

          <a
            href="https://t.me/Nox_Ismoilov"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Send className="h-4 w-4" />
            <span>{t.upgrade.openTelegram}</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>
        </div>
      </div>
    </div>
  );
}
