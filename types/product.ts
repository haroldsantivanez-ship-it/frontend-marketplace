export interface Category {
  id: number;
  nombre: string;
}

export interface Product {
  id: number;
  nombre: string;
  precio: number;
  descripcion?: string;
  imageUrl?: string | null;
  CategoryId?: number | null;
  Category?: Category | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type Role = 'ADMIN' | 'CUSTOMER';

export interface SessionUser {
  id: number;
  nombre: string;
  email: string;
  role: Role;
  exp?: number;
}
