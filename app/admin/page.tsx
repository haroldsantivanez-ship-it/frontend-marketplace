'use client';

import { useState, useEffect } from 'react';
import { Product, Category, ApiResponse } from '@/types/product';
import { getToken } from '@/lib/auth';
import { formatPrecio } from '@/lib/format';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const vacio = { nombre: '', precio: '', descripcion: '', imageUrl: '', CategoryId: '' };

const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-mint';

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    descripcion: '',
    imageUrl: '',
    CategoryId: '',
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetchProducts();
    fetch(`${API_URL}/categories`)
      .then((r) => r.json())
      .then((d: ApiResponse<Category[]>) => d.success && setCategories(d.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(''), 2500);
    return () => clearTimeout(t);
  }, [aviso]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products`);
      const data: ApiResponse<Product[]> = await res.json();
      if (data.success) setProducts(data.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId
      ? `${API_URL}/products/${editingId}`
      : `${API_URL}/products`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          nombre: formData.nombre,
          precio: parseFloat(formData.precio),
          descripcion: formData.descripcion || undefined,
          imageUrl: formData.imageUrl || null,
          CategoryId: formData.CategoryId ? Number(formData.CategoryId) : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setAviso(data.message);
      } else {
        setAviso(editingId ? 'Producto actualizado' : 'Producto creado');
        setFormData(vacio);
        setEditingId(null);
        fetchProducts();
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleEdit = (product: Product) => {
    setFormData({
      nombre: product.nombre,
      precio: product.precio.toString(),
      descripcion: product.descripcion || '',
      imageUrl: product.imageUrl || '',
      CategoryId: product.CategoryId ? String(product.CategoryId) : '',
    });
    setEditingId(product.id);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro?')) return;

    try {
      const res = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) {
        const data = await res.json();
        setAviso(data.message);
      } else {
        setAviso('Producto eliminado');
        fetchProducts();
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleCancel = () => {
    setFormData(vacio);
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="text-center text-ink-soft">Cargando productos...</div>
      </div>
    );
  }

  const total = products.reduce((sum, p) => sum + Number(p.precio), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight">
          Administración<br />de Productos
        </h1>
        <dl className="flex gap-8">
          <div>
            <dt className="text-sm text-ink-soft">En vitrina</dt>
            <dd className="font-display text-2xl font-bold tabular">{products.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-soft">Valor total</dt>
            <dd className="font-display text-2xl font-bold tabular text-emerald">S/ {formatPrecio(total)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-[22rem_1fr] gap-8 items-start">
        <div className={`rounded-3xl p-7 text-white transition-colors lg:sticky lg:top-24 ${editingId ? 'bg-emerald-dark' : 'bg-ink'}`}>
          <h2 className="font-display text-xl font-semibold">
            {editingId ? 'Editar Producto' : 'Crear Producto'}
          </h2>
          {editingId && (
            <p className="mt-1 text-sm text-mint tabular">Editando el N.º {String(editingId).padStart(3, '0')}</p>
          )}
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="nombre" className="block text-sm font-semibold text-white/70 mb-1.5">
                Nombre
              </label>
              <input
                id="nombre"
                type="text"
                required
                placeholder="Ej. Mouse inalámbrico"
                value={formData.nombre}
                onChange={(e) =>
                  setFormData({ ...formData, nombre: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="precio" className="block text-sm font-semibold text-white/70 mb-1.5">
                Precio (S/)
              </label>
              <input
                id="precio"
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={formData.precio}
                onChange={(e) =>
                  setFormData({ ...formData, precio: e.target.value })
                }
                className={`${inputClass} tabular`}
              />
            </div>

            <div>
              <label htmlFor="descripcion" className="block text-sm font-semibold text-white/70 mb-1.5">
                Descripción
              </label>
              <textarea
                id="descripcion"
                rows={3}
                placeholder="Opcional"
                value={formData.descripcion}
                onChange={(e) =>
                  setFormData({ ...formData, descripcion: e.target.value })
                }
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <label htmlFor="categoria" className="block text-sm font-semibold text-white/70 mb-1.5">
                Categoría
              </label>
              <select
                id="categoria"
                value={formData.CategoryId}
                onChange={(e) => setFormData({ ...formData, CategoryId: e.target.value })}
                className={`${inputClass} [&>option]:text-ink`}
              >
                <option value="">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="imagen" className="block text-sm font-semibold text-white/70 mb-1.5">
                URL de la imagen
              </label>
              <input
                id="imagen"
                type="url"
                placeholder="https://..."
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-full bg-mint py-3 font-bold text-ink transition-colors hover:bg-white"
              >
                {editingId ? 'Actualizar' : 'Crear'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-full border border-white/30 px-5 py-3 font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="overflow-hidden rounded-3xl border border-line bg-white">
          {products.length === 0 ? (
            <p className="px-6 py-16 text-center text-ink-soft">
              Todavía no hay productos. Crea el primero con el formulario.
            </p>
          ) : (
            <table className="w-full">
              <thead className="border-b border-line">
                <tr className="text-left text-sm text-ink-soft">
                  <th className="px-6 py-4 font-semibold">Nombre</th>
                  <th className="px-6 py-4 font-semibold">Categoría</th>
                  <th className="px-6 py-4 font-semibold text-right">Precio</th>
                  <th className="px-6 py-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className={editingId === product.id ? 'bg-mint/60' : 'hover:bg-canvas/70'}
                  >
                    <td className="px-6 py-4">
                      <span className="block text-xs text-ink-soft tabular">N.º {String(product.id).padStart(3, '0')}</span>
                      <span className="font-semibold">{product.nombre}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-ink-soft">
                      {product.Category?.nombre ?? 'Sin categoría'}
                    </td>
                    <td className="px-6 py-4 text-right font-display font-semibold tabular whitespace-nowrap">
                      S/ {formatPrecio(product.precio)}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(product)}
                        className="mr-2 rounded-full border border-line px-4 py-1.5 text-sm font-semibold hover:border-ink"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="rounded-full px-4 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {aviso && (
        <div role="status" className="toast fixed bottom-6 right-6 rounded-full bg-ink px-5 py-3 font-semibold text-white shadow-xl">
          {aviso}
        </div>
      )}
    </div>
  );
}
