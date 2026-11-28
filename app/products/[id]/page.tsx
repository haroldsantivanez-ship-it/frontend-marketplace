import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Product, ApiResponse } from '@/types/product';
import { formatPrecio } from '@/lib/format';
import ProductImage from '@/components/ProductImage';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function getProduct(id: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_URL}/products/${id}`, {
      cache: 'no-store',
    });

    if (!res.ok) return null;

    const data: ApiResponse<Product> = await res.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <Link href="/" className="inline-block mb-10 font-semibold text-emerald hover:underline">
        ← Volver a productos
      </Link>

      <div className="grid gap-10 md:grid-cols-[1fr_20rem] md:items-start">
        <div>
          <ProductImage product={product} className="mb-8 aspect-[16/9] w-full rounded-3xl" />
          <p className="text-sm font-semibold text-ink-soft tabular">
            N.º {String(product.id).padStart(3, '0')}
            {product.Category && <span className="ml-3 rounded-full bg-white px-3 py-1">{product.Category.nombre}</span>}
          </p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl font-bold leading-tight tracking-tight">
            {product.nombre}
          </h1>

          {product.descripcion && (
            <div className="mt-8 max-w-[60ch]">
              <h2 className="text-lg font-bold">Descripción</h2>
              <p className="mt-2 text-lg leading-relaxed text-ink-soft">
                {product.descripcion}
              </p>
            </div>
          )}

          <div className="mt-10 border-t border-line pt-6 text-sm text-ink-soft">
            ID del producto: {product.id}
          </div>
        </div>

        <div className="tag p-8 pr-14 shadow-[0_24px_40px_-26px_rgba(21,23,28,0.6)]">
          <p className="text-sm font-semibold text-ink-soft">Precio</p>
          <p className="mt-2 font-display text-5xl font-bold tabular">
            <span className="text-xl align-top mr-1">S/</span>
            {formatPrecio(product.precio)}
          </p>
          <p className="mt-6 border-t border-dashed border-kraft-dark pt-4 text-sm text-ink-soft">
            Precio en soles, IGV incluido.
          </p>
        </div>
      </div>
    </div>
  );
}
