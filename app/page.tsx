import Link from 'next/link';
import { Product, Category, ApiResponse } from '@/types/product';
import { formatPrecio } from '@/lib/format';
import ProductImage from '@/components/ProductImage';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function getProducts(categoryId?: string): Promise<Product[]> {
  try {
    const query = categoryId ? `?categoryId=${categoryId}` : '';
    const res = await fetch(`${API_URL}/products${query}`, {
      cache: 'no-store',
    });

    if (!res.ok) return [];

    const data: ApiResponse<Product[]> = await res.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/categories`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data: ApiResponse<Category[]> = await res.json();
    return data.success ? data.data : [];
  } catch {
    return [];
  }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; aviso?: string }>;
}) {
  const { categoria, aviso } = await searchParams;
  const [products, categories] = await Promise.all([getProducts(categoria), getCategories()]);
  const activa = categories.find((c) => String(c.id) === categoria);
  const precios = products.map((p) => Number(p.precio));
  const desde = precios.length ? Math.min(...precios) : 0;

  const chip = (activo: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      activo ? 'bg-ink text-white' : 'bg-white text-ink-soft hover:text-ink'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      {aviso === 'sin-permiso' && (
        <p role="alert" className="mb-8 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white">
          Tu cuenta es CUSTOMER: el panel de administración es solo para ADMIN.
        </p>
      )}

      <header className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h1 className="font-display text-4xl md:text-6xl font-bold leading-[1.02] tracking-tight">
            La vitrina<br />de hoy
          </h1>
          <p className="mt-4 max-w-[46ch] text-lg text-ink-soft">
            Tecnología para estudiar, trabajar y jugar. Elige una etiqueta para ver el detalle del producto.
          </p>
        </div>
        {products.length > 0 && (
          <dl className="flex gap-8">
            <div>
              <dt className="text-sm text-ink-soft">Productos</dt>
              <dd className="font-display text-3xl font-bold tabular">{products.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-soft">Desde</dt>
              <dd className="font-display text-3xl font-bold tabular text-emerald">S/ {formatPrecio(desde)}</dd>
            </div>
          </dl>
        )}
      </header>

      {/* Tarea: filtro por categorías */}
      {categories.length > 0 && (
        <nav aria-label="Filtrar por categoría" className="mt-10 flex flex-wrap gap-2">
          <Link href="/" className={chip(!activa)} aria-current={!activa ? 'page' : undefined}>
            Todas
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/?categoria=${c.id}`}
              className={chip(activa?.id === c.id)}
              aria-current={activa?.id === c.id ? 'page' : undefined}
            >
              {c.nombre}
            </Link>
          ))}
        </nav>
      )}

      {products.length === 0 ? (
        <div className="mt-14 rounded-3xl border-2 border-dashed border-line px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold">
            {activa ? `No hay productos en ${activa.nombre}` : 'La vitrina está vacía'}
          </p>
          <p className="mt-2 text-ink-soft">
            {activa
              ? 'Prueba con otra categoría.'
              : 'Agrega productos desde el panel de administración o revisa que el backend esté corriendo.'}
          </p>
        </div>
      ) : (
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="tag group flex flex-col p-5 pr-12 shadow-[0_18px_30px_-22px_rgba(21,23,28,0.55)] transition-transform hover:-translate-y-1"
            >
              <ProductImage product={product} className="aspect-[4/3] w-full rounded-xl" />
              <div className="mt-4 flex items-center justify-between text-xs font-semibold text-ink-soft tabular">
                <span>N.º {String(product.id).padStart(3, '0')}</span>
                {product.Category && <span className="rounded-full bg-white/70 px-2.5 py-1">{product.Category.nombre}</span>}
              </div>
              <h2 className="mt-2 text-xl font-bold leading-snug">
                {product.nombre}
              </h2>
              {product.descripcion && (
                <p className="mt-2 text-sm text-ink-soft line-clamp-2">
                  {product.descripcion}
                </p>
              )}
              <p className="mt-auto pt-5 font-display text-3xl font-bold tabular">
                <span className="text-base align-top mr-1">S/</span>
                {formatPrecio(product.precio)}
              </p>
              <span className="mt-4 border-t border-dashed border-kraft-dark pt-3 text-sm font-semibold text-emerald group-hover:underline">
                Ver detalle
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
