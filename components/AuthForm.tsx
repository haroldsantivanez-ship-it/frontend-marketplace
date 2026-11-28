'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ApiResponse, SessionUser } from '@/types/product';
import { saveSession } from '@/lib/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const inputClass =
  'w-full rounded-xl border border-line bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ nombre: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const esLogin = mode === 'login';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const res = await fetch(`${API_URL}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(esLogin ? { email: form.email, password: form.password } : form),
      });
      const data: ApiResponse<{ token: string; user: SessionUser }> = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message);
        return;
      }
      saveSession(data.data.token);
      const next = searchParams.get('next');
      const destino = next && (next !== '/admin' || data.data.user.role === 'ADMIN') ? next : '/';
      router.push(destino);
      router.refresh();
    } catch {
      setError('No se pudo conectar con el servidor. Revisa que el backend esté corriendo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-4 py-14 md:grid-cols-2 md:items-center md:py-20">
      <div>
        <h1 className="font-display text-4xl md:text-5xl font-bold leading-[1.05] tracking-tight">
          {esLogin ? <>Bienvenido<br />de vuelta</> : <>Crea tu<br />cuenta</>}
        </h1>
        <p className="mt-4 max-w-[40ch] text-lg text-ink-soft">
          {esLogin
            ? 'Inicia sesión para ver la vitrina y el detalle de cada producto.'
            : 'Las cuentas nuevas se crean como CUSTOMER y pueden ver toda la vitrina.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="tag space-y-5 p-8 pr-14 shadow-[0_24px_40px_-26px_rgba(21,23,28,0.6)]">
        {!esLogin && (
          <div>
            <label htmlFor="nombre" className="mb-1.5 block text-sm font-semibold">Nombre</label>
            <input id="nombre" required autoComplete="name" value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })} className={inputClass} />
          </div>
        )}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Correo electrónico</label>
          <input id="email" type="email" required autoComplete="email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Contraseña</label>
          <input id="password" type="password" required minLength={6}
            autoComplete={esLogin ? 'current-password' : 'new-password'} value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
        </div>

        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}

        <button type="submit" disabled={enviando}
          className="w-full rounded-full bg-ink py-3 font-bold text-white transition-colors hover:bg-emerald disabled:opacity-60">
          {enviando ? 'Un momento...' : esLogin ? 'Iniciar sesión' : 'Crear cuenta'}
        </button>

        <p className="border-t border-dashed border-kraft-dark pt-4 text-sm text-ink-soft">
          {esLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
          <Link href={esLogin ? '/register' : '/login'} className="font-semibold text-emerald hover:underline">
            {esLogin ? 'Regístrate' : 'Inicia sesión'}
          </Link>
        </p>
      </form>
    </div>
  );
}
