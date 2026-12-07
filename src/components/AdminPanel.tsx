import {useCallback, useEffect, useState} from 'react';
import type {FormEvent} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type {TranslationDict} from '../i18n';
import {apiFetch} from '../lib/api';
import type {AdminStats, AdminStatus} from '../types';

interface AdminPanelProps {
  t: TranslationDict;
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  onBack: () => void;
  onUserPlanUpdated: (userId: string, maxSlots: number) => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function AdminPanel({
  t,
  adminToken,
  onAdminTokenChange,
  onBack,
  onUserPlanUpdated,
}: AdminPanelProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/status', {
        headers: adminToken ? {Authorization: `Bearer ${adminToken}`} : {},
      });
      if (res.ok) {
        const data = (await res.json()) as AdminStatus;
        setStatus(data);
        if (!data.authenticated && adminToken) {
          onAdminTokenChange(null);
        }
      }
    } catch {
      // Ignore network errors
    }
  }, [adminToken, onAdminTokenChange]);

  const loadStats = useCallback(async (token: string) => {
    setStatsLoading(true);
    try {
      const res = await apiFetch('/api/admin/stats', {
        headers: {Authorization: `Bearer ${token}`},
      });
      if (res.status === 401) {
        onAdminTokenChange(null);
        setStats(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as AdminStats;
        setStats(data);
      }
    } finally {
      setStatsLoading(false);
    }
  }, [onAdminTokenChange]);

  useEffect(() => {
    void checkStatus();
  }, [checkStatus]);

  useEffect(() => {
    if (adminToken) {
      void loadStats(adminToken);
    } else {
      setStats(null);
    }
  }, [adminToken, loadStats]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.trim().length < 4) {
      setAuthError(t.admin.errShortPasscode);
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint = status?.configured ? '/api/admin/login' : '/api/admin/setup';
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode: passcode.trim()}),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.errorCode === 'WRONG_PASSCODE') {
          setAuthError(t.admin.errWrongPasscode);
        } else if (data?.errorCode === 'INVALID_PASSCODE') {
          setAuthError(t.admin.errShortPasscode);
        } else {
          setAuthError(t.auth.errGeneric);
        }
        return;
      }
      setPasscode('');
      onAdminTokenChange(data.adminToken);
      setStatus({configured: true, authenticated: true});
    } catch {
      setAuthError(t.auth.errGeneric);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleTogglePlan = async (userId: string, nextSlots: 5 | 100) => {
    if (!adminToken) return;
    setUpdatingUserId(userId);
    try {
      const res = await apiFetch(`/api/admin/users/${userId}/plan`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({maxSlots: nextSlots}),
      });
      if (res.ok) {
        onUserPlanUpdated(userId, nextSlots);
        await loadStats(adminToken);
      }
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      await apiFetch('/api/admin/logout', {
        method: 'POST',
        headers: {Authorization: `Bearer ${adminToken}`},
      }).catch(() => {});
    }
    onAdminTokenChange(null);
    setStats(null);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.admin.backToApp}</span>
          </button>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white">
            {t.admin.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.admin.subtitle}</p>
        </div>

        {adminToken && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadStats(adminToken)}
              disabled={statsLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${statsLoading ? 'animate-spin' : ''}`} />
              <span>{t.admin.refreshBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{t.admin.logoutBtn}</span>
            </button>
          </div>
        )}
      </div>

      {/* Admin Auth Gate */}
      {!adminToken ? (
        <section className="mx-auto mt-8 max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-blue-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-950 dark:text-white">
            {status?.configured === false ? t.admin.setupTitle : t.admin.loginTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {status?.configured === false ? t.admin.setupDesc : t.admin.loginDesc}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.admin.passcodeLabel}
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={t.admin.passcodePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            {authError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {status?.configured === false ? t.admin.setupBtn : t.admin.loginBtn}
            </button>
          </form>
        </section>
      ) : (
        <>
          {/* KPI strip */}
          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{t.admin.totalUsersLabel}</span>
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="mt-3 font-display text-3xl font-extrabold text-slate-950 dark:text-white tabular-nums">
                {stats ? stats.totalUsers : '—'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{t.admin.proUsersLabel}</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="mt-3 font-display text-3xl font-extrabold text-slate-950 dark:text-white tabular-nums">
                {stats ? stats.proUsers : '—'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{t.admin.totalPasswordsLabel}</span>
                <KeyRound className="h-4 w-4 text-slate-600 dark:text-slate-400" />
              </div>
              <div className="mt-3 font-display text-3xl font-extrabold text-slate-950 dark:text-white tabular-nums">
                {stats ? stats.totalVaultEntries : '—'}
              </div>
            </div>
          </section>

          {/* Users directory table */}
          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                {t.admin.usersTableTitle}
              </h2>
            </div>

            {!stats || stats.users.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                {t.admin.noUsers}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                    <tr>
                      <th className="px-6 py-3">{t.admin.colEmail}</th>
                      <th className="px-6 py-3">{t.admin.colRegisteredAt}</th>
                      <th className="px-6 py-3 text-right">{t.admin.colSavedPasswords}</th>
                      <th className="px-6 py-3">{t.admin.colPlan}</th>
                      <th className="px-6 py-3 text-right">{t.admin.colManage}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {stats.users.map((row) => {
                      const isPro = row.maxSlots >= 100;
                      const busy = updatingUserId === row.id;
                      return (
                        <tr
                          key={row.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                        >
                          <td className="px-6 py-3.5 font-medium text-slate-950 dark:text-white">
                            {row.email}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                            {formatDateTime(row.createdAt)}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                            {row.entryCount} / {row.maxSlots}
                          </td>
                          <td className="px-6 py-3.5 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {isPro ? t.vault.proPlan : t.vault.freePlan}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleTogglePlan(row.id, isPro ? 5 : 100)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                                isPro
                                  ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                                  : 'bg-blue-600 text-white hover:bg-blue-700'
                              }`}
                            >
                              {isPro ? t.admin.revokePro : t.admin.grantPro}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
