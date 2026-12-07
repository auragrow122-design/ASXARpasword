import {useMemo, useState} from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {TranslationDict} from '../i18n';
import type {UserProfile, VaultCategory, VaultEntry} from '../types';

interface VaultDashboardProps {
  t: TranslationDict;
  user: UserProfile;
  entries: VaultEntry[];
  loading: boolean;
  onAddClick: () => void;
  onEditClick: (entry: VaultEntry) => void;
  onDeleteEntry: (id: string) => Promise<void>;
  onOpenUpgrade: () => void;
}

const FILTER_CATEGORIES: Array<'all' | VaultCategory> = [
  'all',
  'social',
  'finance',
  'work',
  'personal',
  'other',
];

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export default function VaultDashboard({
  t,
  user,
  entries,
  loading,
  onAddClick,
  onEditClick,
  onDeleteEntry,
  onOpenUpgrade,
}: VaultDashboardProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | VaultCategory>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const usedCount = entries.length;
  const maxSlots = user.maxSlots;
  const isAtLimit = usedCount >= maxSlots;
  const usagePercent = Math.min(100, Math.round((usedCount / Math.max(1, maxSlots)) * 100));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.username.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [entries, search, categoryFilter]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({...prev, [id]: !prev[id]}));
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top summary & quota strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              {t.vault.title}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">{user.email}</span>
              <span aria-hidden="true">·</span>
              <span>{maxSlots >= 100 ? t.vault.proPlan : t.vault.freePlan}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <div className="min-w-52">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>{t.vault.slotsUsed}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-950 dark:text-white">
                  {usedCount} / {maxSlots}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full transition-all ${
                    isAtLimit ? 'bg-amber-500' : 'bg-blue-600'
                  }`}
                  style={{width: `${usagePercent}%`}}
                />
              </div>
            </div>

            {maxSlots < 100 && (
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t.vault.upgradeCta}</span>
              </button>
            )}

            <button
              type="button"
              onClick={isAtLimit ? onOpenUpgrade : onAddClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t.vault.addPassword}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Limit notice when 5/5 reached on free plan */}
      {isAtLimit && maxSlots < 100 && (
        <section className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-800/70 dark:bg-amber-950/40">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
            <div>
              <h2 className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                {t.vault.limitBannerTitle}
              </h2>
              <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                {t.vault.limitBannerDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.vault.upgradeCta}
          </button>
        </section>
      )}

      {/* Search & Category Filter toolbar */}
      <section className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.vault.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
          {FILTER_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            const label = cat === 'all' ? t.vault.allCategories : t.vault.categories[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Vault List / Table */}
      <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {[1, 2, 3].map((row) => (
              <div key={row} className="flex items-center justify-between gap-4 px-6 py-4">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-blue-600 dark:border-slate-800 dark:bg-slate-950 dark:text-blue-400">
              <KeyRound className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-slate-950 dark:text-white">
              {t.vault.emptyTitle}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              {t.vault.emptyDesc}
            </p>
            <button
              type="button"
              onClick={onAddClick}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t.vault.emptyBtn}</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.vault.noResults}
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {/* Desktop table header */}
            <div className="hidden md:grid md:grid-cols-12 md:gap-4 bg-slate-50/80 px-6 py-3 text-xs font-semibold text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
              <div className="col-span-3">{t.vault.colService}</div>
              <div className="col-span-3">{t.vault.colUsername}</div>
              <div className="col-span-3">{t.vault.colPassword}</div>
              <div className="col-span-2">{t.vault.colDetails}</div>
              <div className="col-span-1 text-right">{t.vault.colActions}</div>
            </div>

            {filtered.map((item) => {
              const isRevealed = Boolean(revealedIds[item.id]);
              const userCopied = copiedKey === `u-${item.id}`;
              const pwCopied = copiedKey === `p-${item.id}`;
              const initial = item.title.charAt(0).toUpperCase() || 'A';

              return (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-3 px-4 py-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors sm:px-6 md:grid-cols-12 md:items-center md:gap-4"
                >
                  {/* Service */}
                  <div className="flex items-center gap-3 md:col-span-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold text-white dark:bg-blue-600/20 dark:text-blue-300">
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-semibold text-sm text-slate-950 dark:text-white">
                          {item.title}
                        </span>
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 shrink-0"
                            title={item.url}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      {item.notes && (
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Username */}
                  <div className="flex items-center justify-between gap-2 md:col-span-3 min-w-0">
                    <span className="truncate text-sm text-slate-700 dark:text-slate-300">
                      {item.username || '—'}
                    </span>
                    {item.username && (
                      <button
                        type="button"
                        onClick={() => handleCopy(item.username, `u-${item.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white shrink-0 cursor-pointer"
                        title={t.vault.copy}
                      >
                        {userCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Password */}
                  <div className="flex items-center justify-between gap-2 md:col-span-3 min-w-0">
                    <span className="truncate font-mono text-sm text-slate-900 dark:text-slate-100">
                      {isRevealed ? item.password : '••••••••••••'}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleReveal(item.id)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                        aria-label={isRevealed ? t.vault.hide : t.vault.show}
                        title={isRevealed ? t.vault.hide : t.vault.show}
                      >
                        {isRevealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.password, `p-${item.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                        title={t.vault.copy}
                      >
                        {pwCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-700 dark:text-emerald-400">
                              {t.vault.copied}
                            </span>
                          </>
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Category & date metadata (unboxed text with dot separator) */}
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 md:col-span-2">
                    <span>{t.vault.categories[item.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatShortDate(item.updatedAt)}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-1 md:col-span-1">
                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteEntry(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap cursor-pointer"
                        >
                          {t.vault.delete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                        >
                          {t.vault.cancel}
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditClick(item)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                          aria-label={t.vault.edit}
                          title={t.vault.edit}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400 cursor-pointer"
                          aria-label={t.vault.delete}
                          title={t.vault.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
