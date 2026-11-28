export function formatPrecio(precio: number | string) {
  return Number(precio).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
