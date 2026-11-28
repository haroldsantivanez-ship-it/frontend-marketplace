import { SessionUser } from '@/types/product';

export const TOKEN_COOKIE = 'token';

// Lee el contenido (payload) del JWT. La firma la valida el backend en cada petición protegida.
export function decodeToken(token?: string | null): SessionUser | null {
  if (!token) return null;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(payload)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    );
    const user = JSON.parse(json) as SessionUser;
    if (user.exp && user.exp * 1000 < Date.now()) return null;
    return user;
  } catch {
    return null;
  }
}

// Solo en el navegador
export function getToken(): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${TOKEN_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function saveSession(token: string) {
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(token)}; path=/; max-age=86400; samesite=lax`;
}

export function clearSession() {
  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
