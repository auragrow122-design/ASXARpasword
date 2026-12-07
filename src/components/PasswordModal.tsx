import {useEffect, useState} from 'react';
import type {FormEvent} from 'react';
import {AlertCircle, Eye, EyeOff, RefreshCw, X} from 'lucide-react';
import type {TranslationDict} from '../i18n';
import type {VaultCategory, VaultEntry} from '../types';

interface PasswordModalProps {
  t: TranslationDict;
  open: boolean;
  editingEntry: VaultEntry | null;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    username: string;
    password: string;
    category: VaultCategory;
    url: string;
    notes: string;
  }) => Promise<void>;
}

const CATEGORIES: VaultCategory[] = ['social', 'finance', 'work', 'personal', 'other'];

function generateStrongPassword(length = 16): string {
  const lower = 'abcdefghijkmnpqrstuvwxyz';
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = '23456789';
  const symbols = '!@#$%^&*-_+=';
  const all = lower + upper + digits + symbols;
  const array = new Uint32Array(length);
  window.crypto.getRandomValues(array);
  const chars: string[] = [
    lower[array[0] % lower.length],
    upper[array[1] % upper.length],
    digits[array[2] % digits.length],
    symbols[array[3] % symbols.length],
  ];
  for (let i = 4; i < length; i++) {
    chars.push(all[array[i] % all.length]);
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = array[i] % (i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return chars.join('');
}

function getPasswordStrength(pw: string): 'weak' | 'medium' | 'strong' {
  if (!pw || pw.length < 8) return 'weak';
  let score = 0;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  if (score >= 3) return 'strong';
  return 'medium';
}

export default function PasswordModal({
  t,
  open,
  editingEntry,
  onClose,
  onSave,
}: PasswordModalProps) {
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [category, setCategory] = useState<VaultCategory>('social');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingEntry) {
      setTitle(editingEntry.title);
      setUsername(editingEntry.username);
      setPassword(editingEntry.password);
      setCategory(editingEntry.category);
      setUrl(editingEntry.url);
      setNotes(editingEntry.notes);
    } else {
      setTitle('');
      setUsername('');
      setPassword('');
      setCategory('social');
      setUrl('');
      setNotes('');
    }
    setShowPw(false);
    setErrorMsg('');
  }, [open, editingEntry]);

  if (!open) return null;

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!title.trim() || !password) {
      setErrorMsg(t.modal.errMissing);
      return;
    }
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        username: username.trim(),
        password,
        category,
        url: url.trim(),
        notes: notes.trim(),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.auth.errGeneric);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            {editingEntry ? t.modal.editTitle : t.modal.addTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            aria-label={t.modal.cancelBtn}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              {t.modal.serviceLabel}
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.modal.servicePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              {t.modal.usernameLabel}
            </label>
            <input
              type="text"
              maxLength={140}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.modal.usernamePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.modal.passwordLabel}
              </label>
              <button
                type="button"
                onClick={() => {
                  setPassword(generateStrongPassword(16));
                  setShowPw(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t.modal.generateBtn}</span>
              </button>
            </div>
            <div className="relative mt-1.5">
              <input
                type={showPw ? 'text' : 'password'}
                required
                maxLength={256}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.modal.passwordPlaceholder}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-11 font-mono text-sm text-slate-950 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                aria-label={showPw ? t.vault.hide : t.vault.show}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {password.length > 0 && (
              <div className="mt-2 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full transition-all ${
                      strength === 'strong'
                        ? 'w-full bg-emerald-600'
                        : strength === 'medium'
                          ? 'w-2/3 bg-amber-500'
                          : 'w-1/3 bg-red-600'
                    }`}
                  />
                </div>
                <span
                  className={`text-xs font-medium ${
                    strength === 'strong'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : strength === 'medium'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {strength === 'strong'
                    ? t.modal.strengthStrong
                    : strength === 'medium'
                      ? t.modal.strengthMedium
                      : t.modal.strengthWeak}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.modal.categoryLabel}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VaultCategory)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.vault.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.modal.urlLabel}
              </label>
              <input
                type="text"
                maxLength={300}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={t.modal.urlPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              {t.modal.notesLabel}
            </label>
            <textarea
              rows={2}
              maxLength={400}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.modal.notesPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {t.modal.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {saving ? t.modal.savingBtn : t.modal.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
