'use client';

import { useRouter } from 'next/navigation';
import { clearSession } from '@/lib/auth';

export default function LogoutButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => {
        clearSession();
        router.push('/login');
        router.refresh();
      }}
      className="rounded-full px-4 py-2 text-ink-soft transition-colors hover:bg-white hover:text-ink"
    >
      Cerrar sesión
    </button>
  );
}
