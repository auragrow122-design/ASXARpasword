export type Language = 'uz' | 'ru' | 'en';

export type VaultCategory = 'social' | 'finance' | 'work' | 'personal' | 'other';

export interface UserProfile {
  id: string;
  email: string;
  maxSlots: number;
  createdAt: string;
}

export interface VaultEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  category: VaultCategory;
  url: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserRow {
  id: string;
  email: string;
  maxSlots: number;
  entryCount: number;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  proUsers: number;
  freeUsers: number;
  totalVaultEntries: number;
  users: AdminUserRow[];
}

export interface AdminStatus {
  configured: boolean;
  authenticated: boolean;
}
