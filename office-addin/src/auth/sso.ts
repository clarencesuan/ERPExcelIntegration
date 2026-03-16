interface AuthSession {
  accessToken: string;
  expiresAt: number;
  userName: string;
  roles: string[];
}

const SESSION_KEY = "neureo.erp.session";

export async function connectWithSso(): Promise<AuthSession> {
  const response = await fetch("https://localhost:4000/api/auth/connect", {
    method: "POST",
    credentials: "include"
  });

  if (!response.ok) {
    throw new Error(`SSO connect failed: ${response.status}`);
  }

  const session = (await response.json()) as AuthSession;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getSession(): AuthSession | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as AuthSession) : null;
}

export async function ensureValidToken(): Promise<string> {
  const current = getSession();
  if (current && current.expiresAt > Date.now() + 60_000) {
    return current.accessToken;
  }

  const refreshResponse = await fetch("https://localhost:4000/api/auth/refresh", {
    method: "POST",
    credentials: "include"
  });

  if (!refreshResponse.ok) {
    throw new Error("Unable to refresh token. Reconnect required.");
  }

  const refreshed = (await refreshResponse.json()) as AuthSession;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(refreshed));
  return refreshed.accessToken;
}
