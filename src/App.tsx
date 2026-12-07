import {useCallback, useEffect, useState} from 'react';
import AdminPanel from './components/AdminPanel';
import AuthScreen from './components/AuthScreen';
import OfflineIndicator from './components/OfflineIndicator';
import PasswordModal from './components/PasswordModal';
import TopBar from './components/TopBar';
import UpgradeModal from './components/UpgradeModal';
import VaultDashboard from './components/VaultDashboard';
import {TRANSLATIONS} from './i18n';
import {apiFetch} from './lib/api';
import type {Language, UserProfile, VaultCategory, VaultEntry} from './types';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = window.localStorage.getItem('asxar_lang');
    if (saved === 'uz' || saved === 'ru' || saved === 'en') return saved;
    return 'uz';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.localStorage.getItem('asxar_theme') === 'dark';
  });

  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [vaultLoading, setVaultLoading] = useState(false);

  const [activeView, setActiveView] = useState<'app' | 'admin'>('app');
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<VaultEntry | null>(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      window.localStorage.setItem('asxar_theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('asxar_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem('asxar_lang', lang);
  }, [lang]);

  const fetchVault = useCallback(async (token: string) => {
    setVaultLoading(true);
    try {
      const res = await apiFetch('/api/vault', {
        headers: {Authorization: `Bearer ${token}`},
      });
      if (res.status === 401) {
        setAuthToken(null);
        setUser(null);
        setEntries([]);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setEntries(Array.isArray(data.items) ? data.items : []);
        if (typeof data.maxSlots === 'number') {
          setUser((prev) => (prev ? {...prev, maxSlots: data.maxSlots} : prev));
        }
      }
    } finally {
      setVaultLoading(false);
    }
  }, []);

  const handleAuthenticated = (token: string, loggedUser: UserProfile) => {
    setAuthToken(token);
    setUser(loggedUser);
    setActiveView('app');
    void fetchVault(token);
  };

  const handleLogout = async () => {
    if (authToken) {
      await apiFetch('/api/auth/logout', {
        method: 'POST',
        headers: {Authorization: `Bearer ${authToken}`},
      }).catch(() => {});
    }
    setAuthToken(null);
    setUser(null);
    setEntries([]);
    setPasswordModalOpen(false);
    setUpgradeModalOpen(false);
  };

  const handleSaveEntry = async (payload: {
    title: string;
    username: string;
    password: string;
    category: VaultCategory;
    url: string;
    notes: string;
  }) => {
    if (!authToken) return;

    if (editingEntry) {
      const res = await apiFetch(`/api/vault/${editingEntry.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || t.auth.errGeneric);
      }
      setEntries((prev) => prev.map((item) => (item.id === editingEntry.id ? data.item : item)));
      setPasswordModalOpen(false);
      setEditingEntry(null);
      return;
    }

    const res = await apiFetch('/api/vault', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.status === 403 && data?.errorCode === 'LIMIT_REACHED') {
      setPasswordModalOpen(false);
      setUpgradeModalOpen(true);
      return;
    }
    if (!res.ok) {
      throw new Error(data?.message || t.auth.errGeneric);
    }
    setEntries((prev) => [data.item, ...prev]);
    setPasswordModalOpen(false);
  };

  const handleDeleteEntry = async (id: string) => {
    if (!authToken) return;
    const res = await apiFetch(`/api/vault/${id}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${authToken}`},
    });
    if (res.ok) {
      setEntries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleUserPlanUpdated = (userId: string, maxSlots: number) => {
    setUser((prev) => (prev && prev.id === userId ? {...prev, maxSlots} : prev));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      <TopBar
        t={t}
        lang={lang}
        onChangeLang={setLang}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((prev) => !prev)}
        user={user}
        activeView={activeView}
        onOpenUpgrade={() => setUpgradeModalOpen(true)}
        onLogout={handleLogout}
        onTriggerAdmin={() => setActiveView('admin')}
        onBackToApp={() => setActiveView('app')}
      />

      {activeView === 'admin' ? (
        <AdminPanel
          t={t}
          adminToken={adminToken}
          onAdminTokenChange={setAdminToken}
          onBack={() => setActiveView('app')}
          onUserPlanUpdated={handleUserPlanUpdated}
        />
      ) : user && authToken ? (
        <VaultDashboard
          t={t}
          user={user}
          entries={entries}
          loading={vaultLoading}
          onAddClick={() => {
            setEditingEntry(null);
            setPasswordModalOpen(true);
          }}
          onEditClick={(entry) => {
            setEditingEntry(entry);
            setPasswordModalOpen(true);
          }}
          onDeleteEntry={handleDeleteEntry}
          onOpenUpgrade={() => setUpgradeModalOpen(true)}
        />
      ) : (
        <AuthScreen t={t} onAuthenticated={handleAuthenticated} />
      )}

      <PasswordModal
        t={t}
        open={passwordModalOpen}
        editingEntry={editingEntry}
        onClose={() => {
          setPasswordModalOpen(false);
          setEditingEntry(null);
        }}
        onSave={handleSaveEntry}
      />

      {user && (
        <UpgradeModal
          t={t}
          open={upgradeModalOpen}
          userEmail={user.email}
          onClose={() => setUpgradeModalOpen(false)}
        />
      )}

      <OfflineIndicator t={t} />
    </div>
  );
}
