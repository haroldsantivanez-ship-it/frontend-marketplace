import Link from 'next/link';
import { cookies } from 'next/headers';
import { decodeToken, TOKEN_COOKIE } from '@/lib/auth';
import LogoutButton from '@/components/LogoutButton';

export default async function Navbar() {
  const user = decodeToken((await cookies()).get(TOKEN_COOKIE)?.value);

  return (
    <nav className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald text-sm font-bold text-white font-display">
              P
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">ProductStore</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-1 sm:gap-2 text-sm font-semibold">
              <span className="hidden md:inline mr-2 text-ink-soft">
                {user.nombre}
                <span className={`ml-2 rounded-full px-2.5 py-1 text-xs ${user.role === 'ADMIN' ? 'bg-ink text-white' : 'bg-mint text-emerald-dark'}`}>
                  {user.role}
                </span>
              </span>
              <Link href="/" className="rounded-full px-4 py-2 text-ink-soft transition-colors hover:bg-white hover:text-ink">
                Productos
              </Link>
              {user.role === 'ADMIN' && (
                <Link href="/admin" className="rounded-full bg-ink px-4 py-2 text-white transition-colors hover:bg-emerald">
                  Admin
                </Link>
              )}
              <LogoutButton />
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Link href="/login" className="rounded-full px-4 py-2 text-ink-soft hover:bg-white hover:text-ink">
                Iniciar sesión
              </Link>
              <Link href="/register" className="rounded-full bg-ink px-4 py-2 text-white hover:bg-emerald">
                Crear cuenta
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
