import {Capacitor} from '@capacitor/core';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

interface LocalStoredUser {
  id: string;
  email: string;
  passwordHash: string;
  vaultSalt: string;
  maxSlots: number;
  createdAt: string;
}

interface LocalEncryptedVaultItem {
  id: string;
  userId: string;
  title: string;
  username: string;
  encryptedPassword: string;
  iv: string;
  category: string;
  url: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface LocalStore {
  adminHash: string | null;
  users: LocalStoredUser[];
  vaultItems: LocalEncryptedVaultItem[];
}

const LOCAL_STORE_KEY = 'asxar_native_vault_store_v1';
const localUserKeys = new Map<string, {userId: string; cryptoKey: CryptoKey}>();
const localAdminTokens = new Set<string>();

function readLocalStore(): LocalStore {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORE_KEY);
    if (!raw) return {adminHash: null, users: [], vaultItems: []};
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      adminHash: typeof parsed.adminHash === 'string' ? parsed.adminHash : null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      vaultItems: Array.isArray(parsed.vaultItems) ? parsed.vaultItems : [],
    };
  } catch {
    return {adminHash: null, users: [], vaultItems: []};
  }
}

function writeLocalStore(data: LocalStore): void {
  window.localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(data));
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = window.atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hashLocalSecret(secret: string, existingSalt?: string): Promise<string> {
  const saltBytes = existingSalt ? fromBase64(existingSalt) : window.crypto.getRandomValues(new Uint8Array(16));
  const saltB64 = existingSalt || toBase64(saltBytes);
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await window.crypto.subtle.deriveBits(
    {name: 'PBKDF2', salt: saltBytes.buffer as ArrayBuffer, iterations: 100000, hash: 'SHA-256'},
    keyMaterial,
    256,
  );
  return `${saltB64}:${toBase64(new Uint8Array(bits))}`;
}

async function verifyLocalSecret(secret: string, stored: string): Promise<boolean> {
  const [salt] = stored.split(':');
  if (!salt) return false;
  const candidate = await hashLocalSecret(secret, salt);
  return candidate === stored;
}

async function deriveLocalAesKey(password: string, vaultSaltB64: string): Promise<CryptoKey> {
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: fromBase64(vaultSaltB64).buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    {name: 'AES-GCM', length: 256},
    false,
    ['encrypt', 'decrypt'],
  );
}

async function encryptLocalText(plaintext: string, key: CryptoKey): Promise<{encrypted: string; iv: string}> {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const cipher = await window.crypto.subtle.encrypt(
    {name: 'AES-GCM', iv},
    key,
    new TextEncoder().encode(plaintext),
  );
  return {encrypted: toBase64(new Uint8Array(cipher)), iv: toBase64(iv)};
}

async function decryptLocalText(encryptedB64: string, ivB64: string, key: CryptoKey): Promise<string> {
  const plain = await window.crypto.subtle.decrypt(
    {name: 'AES-GCM', iv: fromBase64(ivB64).buffer as ArrayBuffer},
    key,
    fromBase64(encryptedB64).buffer as ArrayBuffer,
  );
  return new TextDecoder().decode(plain);
}

function makeResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {'Content-Type': 'application/json'},
  });
}

async function handleNativeLocalApi(path: string, init?: RequestInit): Promise<Response> {
  const method = (init?.method || 'GET').toUpperCase();
  const headers = new Headers(init?.headers || {});
  const authHeader = headers.get('Authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
  const store = readLocalStore();

  if (path === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return makeResponse(400, {errorCode: 'INVALID_EMAIL'});
    }
    if (password.length < 6) {
      return makeResponse(400, {errorCode: 'INVALID_PASSWORD'});
    }
    if (store.users.some((u) => u.email === email)) {
      return makeResponse(409, {errorCode: 'EMAIL_EXISTS'});
    }
    const vaultSalt = toBase64(window.crypto.getRandomValues(new Uint8Array(16)));
    const newUser: LocalStoredUser = {
      id: window.crypto.randomUUID(),
      email,
      passwordHash: await hashLocalSecret(password),
      vaultSalt,
      maxSlots: 5,
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    writeLocalStore(store);
    const token = window.crypto.randomUUID();
    localUserKeys.set(token, {
      userId: newUser.id,
      cryptoKey: await deriveLocalAesKey(password, vaultSalt),
    });
    return makeResponse(201, {
      token,
      user: {id: newUser.id, email: newUser.email, maxSlots: newUser.maxSlots, createdAt: newUser.createdAt},
    });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = store.users.find((u) => u.email === email);
    if (!user || !(await verifyLocalSecret(password, user.passwordHash))) {
      return makeResponse(401, {errorCode: 'INVALID_CREDENTIALS'});
    }
    const token = window.crypto.randomUUID();
    localUserKeys.set(token, {
      userId: user.id,
      cryptoKey: await deriveLocalAesKey(password, user.vaultSalt),
    });
    return makeResponse(200, {
      token,
      user: {id: user.id, email: user.email, maxSlots: user.maxSlots, createdAt: user.createdAt},
    });
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    if (bearer) localUserKeys.delete(bearer);
    return makeResponse(200, {ok: true});
  }

  if (path === '/api/vault' && method === 'GET') {
    const sess = localUserKeys.get(bearer);
    const user = sess ? store.users.find((u) => u.id === sess.userId) : null;
    if (!sess || !user) return makeResponse(401, {errorCode: 'UNAUTHORIZED'});
    const items = await Promise.all(
      store.vaultItems
        .filter((i) => i.userId === user.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map(async (item) => ({
          id: item.id,
          title: item.title,
          username: item.username,
          password: await decryptLocalText(item.encryptedPassword, item.iv, sess.cryptoKey).catch(() => ''),
          category: item.category,
          url: item.url,
          notes: item.notes,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        })),
    );
    return makeResponse(200, {items, maxSlots: user.maxSlots, usedSlots: items.length});
  }

  if (path === '/api/vault' && method === 'POST') {
    const sess = localUserKeys.get(bearer);
    const user = sess ? store.users.find((u) => u.id === sess.userId) : null;
    if (!sess || !user) return makeResponse(401, {errorCode: 'UNAUTHORIZED'});
    const existingCount = store.vaultItems.filter((i) => i.userId === user.id).length;
    if (existingCount >= user.maxSlots) {
      return makeResponse(403, {errorCode: 'LIMIT_REACHED', maxSlots: user.maxSlots});
    }
    const sealed = await encryptLocalText(String(body.password || ''), sess.cryptoKey);
    const now = new Date().toISOString();
    const record: LocalEncryptedVaultItem = {
      id: window.crypto.randomUUID(),
      userId: user.id,
      title: String(body.title || '').trim(),
      username: String(body.username || '').trim(),
      encryptedPassword: sealed.encrypted,
      iv: sealed.iv,
      category: String(body.category || 'other'),
      url: String(body.url || ''),
      notes: String(body.notes || ''),
      createdAt: now,
      updatedAt: now,
    };
    store.vaultItems.push(record);
    writeLocalStore(store);
    return makeResponse(201, {
      item: {...record, password: String(body.password || '')},
      maxSlots: user.maxSlots,
      usedSlots: existingCount + 1,
    });
  }

  if (path.startsWith('/api/vault/') && method === 'PUT') {
    const id = path.slice('/api/vault/'.length);
    const sess = localUserKeys.get(bearer);
    const user = sess ? store.users.find((u) => u.id === sess.userId) : null;
    if (!sess || !user) return makeResponse(401, {errorCode: 'UNAUTHORIZED'});
    const idx = store.vaultItems.findIndex((i) => i.id === id && i.userId === user.id);
    if (idx === -1) return makeResponse(404, {errorCode: 'NOT_FOUND'});
    const sealed = await encryptLocalText(String(body.password || ''), sess.cryptoKey);
    const updated: LocalEncryptedVaultItem = {
      ...store.vaultItems[idx],
      title: String(body.title || '').trim(),
      username: String(body.username || '').trim(),
      encryptedPassword: sealed.encrypted,
      iv: sealed.iv,
      category: String(body.category || 'other'),
      url: String(body.url || ''),
      notes: String(body.notes || ''),
      updatedAt: new Date().toISOString(),
    };
    store.vaultItems[idx] = updated;
    writeLocalStore(store);
    return makeResponse(200, {item: {...updated, password: String(body.password || '')}});
  }

  if (path.startsWith('/api/vault/') && method === 'DELETE') {
    const id = path.slice('/api/vault/'.length);
    const sess = localUserKeys.get(bearer);
    const user = sess ? store.users.find((u) => u.id === sess.userId) : null;
    if (!sess || !user) return makeResponse(401, {errorCode: 'UNAUTHORIZED'});
    store.vaultItems = store.vaultItems.filter((i) => !(i.id === id && i.userId === user.id));
    writeLocalStore(store);
    return makeResponse(200, {ok: true});
  }

  if (path === '/api/admin/status' && method === 'GET') {
    return makeResponse(200, {
      configured: Boolean(store.adminHash),
      authenticated: localAdminTokens.has(bearer),
    });
  }

  if (path === '/api/admin/setup' && method === 'POST') {
    if (store.adminHash) return makeResponse(403, {errorCode: 'ALREADY_CONFIGURED'});
    const passcode = String(body.passcode || '').trim();
    if (passcode.length < 4) return makeResponse(400, {errorCode: 'INVALID_PASSCODE'});
    store.adminHash = await hashLocalSecret(passcode);
    writeLocalStore(store);
    const adminToken = window.crypto.randomUUID();
    localAdminTokens.add(adminToken);
    return makeResponse(201, {adminToken});
  }

  if (path === '/api/admin/login' && method === 'POST') {
    const passcode = String(body.passcode || '').trim();
    if (!store.adminHash || !(await verifyLocalSecret(passcode, store.adminHash))) {
      return makeResponse(401, {errorCode: 'WRONG_PASSCODE'});
    }
    const adminToken = window.crypto.randomUUID();
    localAdminTokens.add(adminToken);
    return makeResponse(200, {adminToken});
  }

  if (path === '/api/admin/logout' && method === 'POST') {
    if (bearer) localAdminTokens.delete(bearer);
    return makeResponse(200, {ok: true});
  }

  if (path === '/api/admin/stats' && method === 'GET') {
    if (!localAdminTokens.has(bearer)) return makeResponse(401, {errorCode: 'ADMIN_UNAUTHORIZED'});
    const counts = new Map<string, number>();
    for (const item of store.vaultItems) {
      counts.set(item.userId, (counts.get(item.userId) || 0) + 1);
    }
    const users = store.users
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => ({
        id: u.id,
        email: u.email,
        maxSlots: u.maxSlots,
        entryCount: counts.get(u.id) || 0,
        createdAt: u.createdAt,
      }));
    const proUsers = users.filter((u) => u.maxSlots >= 100).length;
    return makeResponse(200, {
      totalUsers: users.length,
      proUsers,
      freeUsers: users.length - proUsers,
      totalVaultEntries: store.vaultItems.length,
      users,
    });
  }

  if (path.startsWith('/api/admin/users/') && path.endsWith('/plan') && method === 'PATCH') {
    if (!localAdminTokens.has(bearer)) return makeResponse(401, {errorCode: 'ADMIN_UNAUTHORIZED'});
    const userId = path.slice('/api/admin/users/'.length, -'/plan'.length);
    const maxSlots = body.maxSlots === 100 ? 100 : 5;
    const user = store.users.find((u) => u.id === userId);
    if (!user) return makeResponse(404, {errorCode: 'NOT_FOUND'});
    user.maxSlots = maxSlots;
    writeLocalStore(store);
    return makeResponse(200, {user});
  }

  return makeResponse(404, {errorCode: 'NOT_FOUND'});
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  if (Capacitor.isNativePlatform() && !API_BASE_URL) {
    return handleNativeLocalApi(path, init);
  }
  const url = API_BASE_URL ? `${API_BASE_URL}${path}` : path;
  return fetch(url, init);
}
