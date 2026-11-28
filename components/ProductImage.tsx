import { Product } from '@/types/product';

// Muestra la imagen del producto (ImageUrl) o un marcador con la inicial de su categoría
export default function ProductImage({ product, className = '' }: { product: Product; className?: string }) {
  if (product.imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={product.imageUrl} alt={product.nombre} loading="lazy" className={`object-cover ${className}`} />
    );
  }
  return (
    <div className={`grid place-items-center bg-[repeating-linear-gradient(45deg,#e3d4b8,#e3d4b8_8px,#ddcdaf_8px,#ddcdaf_16px)] ${className}`}>
      <span className="font-display text-3xl font-bold text-kraft-dark">
        {(product.Category?.nombre ?? product.nombre).charAt(0)}
      </span>
    </div>
  );
}
