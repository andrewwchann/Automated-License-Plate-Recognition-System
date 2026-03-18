export type SessionStatus = "ACTIVE" | "DENIED_NON_ADMIN";
export type UserRole = "ADMIN" | "OPERATOR";

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    displayName: string;
    status: string;
    mfaEnabled: boolean;
  };
  role: UserRole;
  sessionStatus: SessionStatus;
  redirectTo: string | null;
}

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export async function login(payload: LoginRequest): Promise<{ ok: true; data: LoginResponse } | { ok: false; status: number; message: string; data?: LoginResponse }> {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (response.status === 200 || response.status === 403) {
    const data = (await response.json()) as LoginResponse;
    if (response.status === 200) {
      return { ok: true, data };
    }
    return { ok: false, status: 403, message: "Only admins can access this portal.", data };
  }

  return { ok: false, status: response.status, message: "Invalid credentials." };
}
