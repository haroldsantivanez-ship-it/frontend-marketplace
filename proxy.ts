import { NextResponse, type NextRequest } from 'next/server';
import { decodeToken, TOKEN_COOKIE } from '@/lib/auth';

// Matriz de acceso de la tarea:
// CUSTOMER -> "/", "/products/[id]"
// ADMIN    -> "/", "/products/[id]", "/admin"
const ROUTES: { pattern: RegExp; roles: string[] }[] = [
  { pattern: /^\/admin(\/.*)?$/, roles: ['ADMIN'] },
  { pattern: /^\/products\/[^/]+$/, roles: ['ADMIN', 'CUSTOMER'] },
  { pattern: /^\/$/, roles: ['ADMIN', 'CUSTOMER'] },
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const user = decodeToken(request.cookies.get(TOKEN_COOKIE)?.value);

  // Si ya inició sesión, no tiene sentido volver a login o registro
  if (user && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  const rule = ROUTES.find((r) => r.pattern.test(pathname));
  if (!rule) return NextResponse.next();

  if (!user) {
    const url = new URL('/login', request.url);
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  if (!rule.roles.includes(user.role)) {
    const url = new URL('/', request.url);
    url.searchParams.set('aviso', 'sin-permiso');
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/products/:path*', '/admin/:path*', '/login', '/register'],
};
