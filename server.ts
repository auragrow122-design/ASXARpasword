import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {ZipArchive} from 'archiver';
import dotenv from 'dotenv';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import {createServer as createViteServer} from 'vite';

dotenv.config();

interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  vaultSalt: string;
  maxSlots: number;
  createdAt: string;
}

interface EncryptedVaultItem {
  id: string;
  userId: string;
  title: string;
  username: string;
  encryptedPassword: string;
  iv: string;
  authTag: string;
  category: string;
  url: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface StoreData {
  adminHash: string | null;
  users: StoredUser[];
  vaultItems: EncryptedVaultItem[];
}

interface ActiveSession {
  token: string;
  userId: string;
  vaultKey: Buffer;
  expiresAt: number;
}

interface AdminSession {
  token: string;
  expiresAt: number;
}

interface AuthenticatedRequest extends Request {
  authSession?: ActiveSession;
  authUser?: StoredUser;
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'asxar-store.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const VALID_CATEGORIES = new Set(['social', 'finance', 'work', 'personal', 'other']);

const sessionSigningSecret = process.env.SESSION_SECRET
  ? Buffer.from(process.env.SESSION_SECRET, 'utf8')
  : crypto.randomBytes(32);

const userSessions = new Map<string, ActiveSession>();
const adminSessions = new Map<string, AdminSession>();

function ensureStoreFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      adminHash: null,
      users: [],
      vaultItems: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readStore(): StoreData {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      adminHash: typeof parsed.adminHash === 'string' ? parsed.adminHash : null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      vaultItems: Array.isArray(parsed.vaultItems) ? parsed.vaultItems : [],
    };
  } catch {
    return {adminHash: null, users: [], vaultItems: []};
  }
}

function writeStore(data: StoreData): void {
  ensureStoreFile();
  const tmpPath = path.join(DATA_DIR, `asxar-store.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = crypto.scryptSync(secret, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function verifyPlaintextConstantTime(input: string, expected: string): boolean {
  const inputDigest = crypto.createHash('sha256').update(input, 'utf8').digest();
  const expectedDigest = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

function deriveVaultKey(password: string, vaultSalt: string): Buffer {
  return crypto.scryptSync(password, vaultSalt, 32);
}

function encryptText(plaintext: string, key: Buffer): {encrypted: string; iv: string; authTag: string} {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return {
    encrypted: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
  };
}

function decryptText(encrypted: string, ivBase64: string, authTagBase64: string, key: Buffer): string {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(ivBase64, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(authTagBase64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encrypted, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

function createSignedToken(payload: string): string {
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', sessionSigningSecret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedToken(token: string): string | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', sessionSigningSecret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  return Buffer.from(encoded, 'base64url').toString('utf8');
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 5 || email.length > 160) return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return null;
  return email;
}

function sanitizeSafeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 300);
    }
    return '';
  } catch {
    return '';
  }
}

function sanitizeCategory(raw: unknown): string {
  if (typeof raw !== 'string') return 'other';
  const normalized = raw.trim().toLowerCase();
  return VALID_CATEGORIES.has(normalized) ? normalized : 'other';
}

function requireUserAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifySignedToken(token)) {
    res.status(401).json({errorCode: 'UNAUTHORIZED', message: 'Authentication required'});
    return;
  }
  const session = userSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    userSessions.delete(token);
    res.status(401).json({errorCode: 'SESSION_EXPIRED', message: 'Session expired'});
    return;
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === session.userId);
  if (!user) {
    userSessions.delete(token);
    res.status(401).json({errorCode: 'UNAUTHORIZED', message: 'User not found'});
    return;
  }
  req.authSession = session;
  req.authUser = user;
  next();
}

function isValidAdminToken(token: string | null): boolean {
  if (!token || !verifySignedToken(token)) return false;
  const session = adminSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (token) adminSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isValidAdminToken(token)) {
    res.status(401).json({errorCode: 'ADMIN_UNAUTHORIZED', message: 'Admin authentication required'});
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  ensureStoreFile();
  const app = express();
  app.use(express.json({limit: '1mb'}));

  const allowedNativeOrigins = new Set(['https://localhost', 'http://localhost', 'capacitor://localhost']);
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedNativeOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  // Download full app + Android Capacitor project as a clean ZIP archive
  app.get('/api/download-zip', (_req, res) => {
    const rootDir = process.cwd();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="ASXAR-app.zip"');

    const archive = new ZipArchive({zlib: {level: 6}});
    archive.on('error', () => {
      if (!res.headersSent) {
        res.status(500).json({errorCode: 'ZIP_ERROR', message: 'Failed to create ZIP archive'});
      } else {
        res.end();
      }
    });
    archive.pipe(res);

    const rootFiles = [
      'package.json',
      'package-lock.json',
      'tsconfig.json',
      'vite.config.ts',
      'capacitor.config.json',
      'index.html',
      'metadata.json',
      'server.ts',
      '.env.example',
      '.gitignore',
    ];

    for (const fileName of rootFiles) {
      const fullPath = path.join(rootDir, fileName);
      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        archive.file(fullPath, {name: `ASXAR-app/${fileName}`});
      }
    }

    const dirs = ['src', 'public', '.github'];
    for (const dirName of dirs) {
      const fullDir = path.join(rootDir, dirName);
      if (fs.existsSync(fullDir) && fs.statSync(fullDir).isDirectory()) {
        archive.directory(fullDir, `ASXAR-app/${dirName}`);
      }
    }

    const androidDir = path.join(rootDir, 'android');
    if (fs.existsSync(androidDir) && fs.statSync(androidDir).isDirectory()) {
      archive.glob(
        '**/*',
        {
          cwd: androidDir,
          dot: true,
          ignore: ['.gradle/**', 'build/**', 'app/build/**', 'local.properties'],
        },
        {prefix: 'ASXAR-app/android'},
      );
    }

    void archive.finalize();
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email) {
      res.status(400).json({errorCode: 'INVALID_EMAIL', message: 'Valid Gmail address required'});
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({errorCode: 'INVALID_PASSWORD', message: 'Password must be 6-128 characters'});
      return;
    }

    const store = readStore();
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({errorCode: 'EMAIL_EXISTS', message: 'Account already exists'});
      return;
    }

    const vaultSalt = crypto.randomBytes(16).toString('hex');
    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      email,
      passwordHash: hashSecret(password),
      vaultSalt,
      maxSlots: 5,
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    writeStore(store);

    const vaultKey = deriveVaultKey(password, vaultSalt);
    const token = createSignedToken(`${newUser.id}:${crypto.randomUUID()}`);
    userSessions.set(token, {
      token,
      userId: newUser.id,
      vaultKey,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        maxSlots: newUser.maxSlots,
        createdAt: newUser.createdAt,
      },
    });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({errorCode: 'INVALID_CREDENTIALS', message: 'Email and password required'});
      return;
    }

    const store = readStore();
    const user = store.users.find((u) => u.email === email);
    if (!user || !verifySecret(password, user.passwordHash)) {
      res.status(401).json({errorCode: 'INVALID_CREDENTIALS', message: 'Invalid email or password'});
      return;
    }

    const vaultKey = deriveVaultKey(password, user.vaultSalt);
    const token = createSignedToken(`${user.id}:${crypto.randomUUID()}`);
    userSessions.set(token, {
      token,
      userId: user.id,
      vaultKey,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        maxSlots: user.maxSlots,
        createdAt: user.createdAt,
      },
    });
  });

  // Auth: Logout
  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      userSessions.delete(token);
    }
    res.json({ok: true});
  });

  // Auth: Current user profile
  app.get('/api/auth/me', requireUserAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const store = readStore();
    const entryCount = store.vaultItems.filter((item) => item.userId === user.id).length;
    res.json({
      user: {
        id: user.id,
        email: user.email,
        maxSlots: user.maxSlots,
        createdAt: user.createdAt,
      },
      entryCount,
    });
  });

  // Vault: List user's encrypted entries
  app.get('/api/vault', requireUserAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const session = req.authSession!;
    const store = readStore();
    const items = store.vaultItems
      .filter((item) => item.userId === user.id)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((item) => {
        let password = '';
        try {
          password = decryptText(item.encryptedPassword, item.iv, item.authTag, session.vaultKey);
        } catch {
          password = '';
        }
        return {
          id: item.id,
          title: item.title,
          username: item.username,
          password,
          category: item.category,
          url: item.url,
          notes: item.notes,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        };
      });

    res.json({
      items,
      maxSlots: user.maxSlots,
      usedSlots: items.length,
    });
  });

  // Vault: Create password entry (enforces 5-slot free limit or 100-slot Pro limit)
  app.post('/api/vault', requireUserAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const session = req.authSession!;
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 80) : '';
    const username = typeof req.body?.username === 'string' ? req.body.username.trim().slice(0, 140) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 256) : '';
    const category = sanitizeCategory(req.body?.category);
    const url = sanitizeSafeUrl(req.body?.url);
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : '';

    if (!title || !password) {
      res.status(400).json({errorCode: 'MISSING_FIELDS', message: 'Title and password are required'});
      return;
    }

    const store = readStore();
    const currentUser = store.users.find((u) => u.id === user.id) || user;
    const existingCount = store.vaultItems.filter((item) => item.userId === currentUser.id).length;

    if (existingCount >= currentUser.maxSlots) {
      res.status(403).json({
        errorCode: 'LIMIT_REACHED',
        maxSlots: currentUser.maxSlots,
        usedSlots: existingCount,
        message: 'Password slot limit reached',
      });
      return;
    }

    const sealed = encryptText(password, session.vaultKey);
    const now = new Date().toISOString();
    const record: EncryptedVaultItem = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      title,
      username,
      encryptedPassword: sealed.encrypted,
      iv: sealed.iv,
      authTag: sealed.authTag,
      category,
      url,
      notes,
      createdAt: now,
      updatedAt: now,
    };

    store.vaultItems.push(record);
    writeStore(store);

    res.status(201).json({
      item: {
        id: record.id,
        title: record.title,
        username: record.username,
        password,
        category: record.category,
        url: record.url,
        notes: record.notes,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      },
      maxSlots: currentUser.maxSlots,
      usedSlots: existingCount + 1,
    });
  });

  // Vault: Update password entry
  app.put('/api/vault/:id', requireUserAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const session = req.authSession!;
    const itemId = String(req.params.id || '');
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 80) : '';
    const username = typeof req.body?.username === 'string' ? req.body.username.trim().slice(0, 140) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 256) : '';
    const category = sanitizeCategory(req.body?.category);
    const url = sanitizeSafeUrl(req.body?.url);
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : '';

    if (!title || !password) {
      res.status(400).json({errorCode: 'MISSING_FIELDS', message: 'Title and password are required'});
      return;
    }

    const store = readStore();
    const index = store.vaultItems.findIndex((item) => item.id === itemId && item.userId === user.id);
    if (index === -1) {
      res.status(404).json({errorCode: 'NOT_FOUND', message: 'Entry not found'});
      return;
    }

    const sealed = encryptText(password, session.vaultKey);
    const existing = store.vaultItems[index];
    const updated: EncryptedVaultItem = {
      ...existing,
      title,
      username,
      encryptedPassword: sealed.encrypted,
      iv: sealed.iv,
      authTag: sealed.authTag,
      category,
      url,
      notes,
      updatedAt: new Date().toISOString(),
    };
    store.vaultItems[index] = updated;
    writeStore(store);

    res.json({
      item: {
        id: updated.id,
        title: updated.title,
        username: updated.username,
        password,
        category: updated.category,
        url: updated.url,
        notes: updated.notes,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      },
    });
  });

  // Vault: Delete password entry
  app.delete('/api/vault/:id', requireUserAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const itemId = String(req.params.id || '');
    const store = readStore();
    const nextItems = store.vaultItems.filter((item) => !(item.id === itemId && item.userId === user.id));
    if (nextItems.length === store.vaultItems.length) {
      res.status(404).json({errorCode: 'NOT_FOUND', message: 'Entry not found'});
      return;
    }
    store.vaultItems = nextItems;
    writeStore(store);
    res.json({ok: true});
  });

  // Admin: Status (checks env ADMIN_PASSCODE or claimed DB hash)
  app.get('/api/admin/status', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const store = readStore();
    const configured = envPasscode.length > 0 || Boolean(store.adminHash);
    const token = extractBearerToken(req);
    res.json({
      configured,
      authenticated: isValidAdminToken(token),
    });
  });

  // Admin: First-run passcode setup (locks automatically once claimed or when env ADMIN_PASSCODE is set)
  app.post('/api/admin/setup', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const store = readStore();
    if (envPasscode.length > 0 || store.adminHash) {
      res.status(403).json({errorCode: 'ALREADY_CONFIGURED', message: 'Admin passcode already configured'});
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({errorCode: 'INVALID_PASSCODE', message: 'Passcode must be 4-64 characters'});
      return;
    }

    store.adminHash = hashSecret(passcode);
    writeStore(store);

    const adminToken = createSignedToken(`admin:${crypto.randomUUID()}`);
    adminSessions.set(adminToken, {
      token: adminToken,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    res.status(201).json({adminToken});
  });

  // Admin: Login
  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({errorCode: 'INVALID_PASSCODE', message: 'Passcode required'});
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const store = readStore();

    let verified = false;
    if (envPasscode.length > 0) {
      verified = verifyPlaintextConstantTime(passcode, envPasscode);
    } else if (store.adminHash) {
      verified = verifySecret(passcode, store.adminHash);
    } else {
      res.status(409).json({errorCode: 'ADMIN_NOT_SETUP', message: 'Admin passcode not set up yet'});
      return;
    }

    if (!verified) {
      res.status(401).json({errorCode: 'WRONG_PASSCODE', message: 'Incorrect admin passcode'});
      return;
    }

    const adminToken = createSignedToken(`admin:${crypto.randomUUID()}`);
    adminSessions.set(adminToken, {
      token: adminToken,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    res.json({adminToken});
  });

  // Admin: Logout
  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) adminSessions.delete(token);
    res.json({ok: true});
  });

  // Admin: Stats & User Directory (never exposes passwords or hashes)
  app.get('/api/admin/stats', requireAdminAuth, (_req, res) => {
    const store = readStore();
    const countsByUser = new Map<string, number>();
    for (const item of store.vaultItems) {
      countsByUser.set(item.userId, (countsByUser.get(item.userId) || 0) + 1);
    }

    const users = store.users
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => ({
        id: u.id,
        email: u.email,
        maxSlots: u.maxSlots,
        entryCount: countsByUser.get(u.id) || 0,
        createdAt: u.createdAt,
      }));

    const proUsers = users.filter((u) => u.maxSlots >= 100).length;

    res.json({
      totalUsers: users.length,
      proUsers,
      freeUsers: users.length - proUsers,
      totalVaultEntries: store.vaultItems.length,
      users,
    });
  });

  // Admin: Upgrade or downgrade a user's password slot quota (5 <-> 100)
  app.patch('/api/admin/users/:id/plan', requireAdminAuth, (req, res) => {
    const userId = String(req.params.id || '');
    const maxSlots = req.body?.maxSlots === 100 ? 100 : req.body?.maxSlots === 5 ? 5 : null;
    if (maxSlots === null) {
      res.status(400).json({errorCode: 'INVALID_PLAN', message: 'maxSlots must be 5 or 100'});
      return;
    }

    const store = readStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) {
      res.status(404).json({errorCode: 'NOT_FOUND', message: 'User not found'});
      return;
    }

    user.maxSlots = maxSlots;
    writeStore(store);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        maxSlots: user.maxSlots,
        createdAt: user.createdAt,
      },
    });
  });

  const httpServer = http.createServer(app);

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : {server: httpServer},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ASXAR server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ASXAR server:', err);
  process.exit(1);
});
