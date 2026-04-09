import type { LoginResponse } from "../services/apiClient";

const AUTH_STORAGE_KEY = "alpr_admin_auth";

export function saveAuthSession(session: LoginResponse): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function loadAuthSession(): LoginResponse | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as LoginResponse;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function isAdminAuthenticated(): boolean {
  const session = loadAuthSession();
  return Boolean(session && session.role === "ADMIN" && session.sessionStatus === "ACTIVE");
}
