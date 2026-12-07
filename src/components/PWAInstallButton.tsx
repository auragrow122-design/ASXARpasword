import {useState} from 'react';
import {createPortal} from 'react-dom';
import {Capacitor} from '@capacitor/core';
import {Check, Copy, Download, FolderArchive, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import type {TranslationDict} from '../i18n';

interface PWAInstallButtonProps {
  t: TranslationDict;
}

export default function PWAInstallButton({t}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, isAndroid, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled || Capacitor.isNativePlatform()) {
    return null;
  }

  const handleClick = async () => {
    setShowGuide(true);
  };

  const handleDirectInstall = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setShowGuide(false);
      }
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title={t.pwa.installBtn}
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{t.pwa.installBtn}</span>
      </button>

      {showGuide &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                      {t.pwa.guideTitle}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isIOS ? 'iPhone / iPad (Safari)' : isAndroid ? 'Android (Chrome)' : t.pwa.guideSubtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                  aria-label={t.pwa.closeBtn}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Primary ZIP Download for APK / GitHub */}
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-800/70 dark:bg-blue-950/40">
                <div className="flex items-start gap-3">
                  <FolderArchive className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                      {t.pwa.zipTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {t.pwa.zipDesc}
                    </p>
                  </div>
                </div>
                <a
                  href="/api/download-zip"
                  download="ASXAR-app.zip"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>{t.pwa.zipBtn}</span>
                </a>
              </div>

              {/* Quick phone home screen installation */}
              <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                {isInstallable && (
                  <button
                    type="button"
                    onClick={handleDirectInstall}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Smartphone className="h-4 w-4" />
                    <span>{t.pwa.installBtn}</span>
                  </button>
                )}

                {isIOS ? (
                  <>
                    <p className="flex items-start gap-2 text-xs">
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">1.</span>
                      <span>
                        {t.pwa.iosStep1} <Share className="inline h-3.5 w-3.5 mx-0.5 text-blue-600 dark:text-blue-400" />
                      </span>
                    </p>
                    <p className="flex items-start gap-2 text-xs">
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">2.</span>
                      <span>{t.pwa.iosStep2}</span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="flex items-start gap-2 text-xs">
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">1.</span>
                      <span>{t.pwa.androidStep1}</span>
                    </p>
                    <p className="flex items-start gap-2 text-xs">
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">2.</span>
                      <span>{t.pwa.androidStep2}</span>
                    </p>
                  </>
                )}

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t.pwa.linkLabel}</div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs text-slate-800 dark:text-slate-200">
                      {typeof window !== 'undefined' ? window.location.origin : ''}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>{t.upgrade.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{t.vault.copy}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full rounded-xl bg-slate-950 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
              >
                {t.pwa.closeBtn}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
