import { PublicUser, UserAccount, UserRole } from '../types';

export const USERS_STORAGE_KEY = 'lark_crumb_users';
export const SESSION_STORAGE_KEY = 'lark_crumb_session';

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`lark_crumb_salt::${password}`);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function loadStoredUsers(): UserAccount[] {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserAccount[]) : [];
  } catch {
    return [];
  }
}

export function saveStoredUsers(users: UserAccount[]): void {
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCurrentSession(): PublicUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PublicUser) : null;
  } catch {
    return null;
  }
}

export function saveCurrentSession(user: PublicUser | null): void {
  try {
    if (user) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function toPublicUser(account: UserAccount): PublicUser {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    createdAt: account.createdAt,
  };
}

export async function registerAccount(params: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<{ ok: true; user: PublicUser; accounts: UserAccount[] } | { ok: false; error: string }> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const trimmedName = params.name.trim();

  if (!trimmedName) {
    return { ok: false, error: 'Please enter your full name.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (params.password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const existing = loadStoredUsers();
  if (existing.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const passwordHash = await hashPassword(params.password);
  const newAccount: UserAccount = {
    id: `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: trimmedName,
    email: normalizedEmail,
    role: params.role,
    passwordHash,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };

  const updated = [newAccount, ...existing];
  saveStoredUsers(updated);
  const publicUser = toPublicUser(newAccount);
  saveCurrentSession(publicUser);

  return { ok: true, user: publicUser, accounts: updated };
}

export async function loginAccount(params: {
  email: string;
  password: string;
}): Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }> {
  const normalizedEmail = params.email.trim().toLowerCase();
  if (!normalizedEmail || !params.password) {
    return { ok: false, error: 'Please enter both your email and password.' };
  }

  const users = loadStoredUsers();
  const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!found) {
    return { ok: false, error: 'No account found for that email address.' };
  }

  const candidateHash = await hashPassword(params.password);
  if (candidateHash !== found.passwordHash) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  const publicUser = toPublicUser(found);
  saveCurrentSession(publicUser);
  return { ok: true, user: publicUser };
}
