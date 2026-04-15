import type { Product } from '../data/products'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const TOKEN_KEY = 'grove_token'

export class ApiError extends Error {
  status: number
  fields?: Record<string, string>
  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

interface BackendError {
  success: false
  message: string
  errors?: Array<{ field: string; message: string } | string>
  fields?: Record<string, string>
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError('Impossible de contacter le serveur. Vérifiez votre connexion.', 0)
  }

  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    /* no body */
  }

  if (!res.ok) {
    const b = (body || {}) as BackendError
    let fieldErrors: Record<string, string> | undefined
    if (Array.isArray(b.errors)) {
      fieldErrors = {}
      for (const e of b.errors) {
        if (typeof e === 'object' && e && 'field' in e) {
          fieldErrors[e.field] = e.message
        }
      }
    }
    const message = b.message || `Erreur serveur (${res.status})`
    throw new ApiError(message, res.status, fieldErrors)
  }

  return body as T
}

/* ---- Products ---- */

interface ApiProduct {
  id: string
  title: string
  subtitle?: string
  description: string
  price: number
  image: string
  badge?: string | null
  category?: string
  stock?: number
  featured?: boolean
}

function toProduct(p: ApiProduct): Product {
  return {
    id: p.id,
    name: p.title,
    subtitle: p.subtitle || '',
    description: p.description,
    price: p.price,
    image: p.image,
    badge: p.badge || undefined,
  }
}

export async function fetchProducts(): Promise<Product[]> {
  const body = await request<{ data: ApiProduct[] }>('/products')
  return body.data.map(toProduct)
}

/* ---- Orders ---- */

export interface OrderPayload {
  items: { product: string; quantity: number }[]
  customer: {
    firstName: string
    lastName: string
    email: string
    address: string
    city: string
    postalCode: string
    country: string
    phone?: string
  }
}

export interface OrderItem {
  product: string
  title: string
  unitPrice: number
  quantity: number
}

export interface Order {
  id: string
  user: string | null
  items: OrderItem[]
  customer: OrderPayload['customer']
  totalAmount: number
  paymentStatus: 'pending' | 'paid' | 'failed'
  paymentMethod: string
  orderStatus: 'received' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  createdAt: string
  updatedAt: string
}

export async function createOrder(payload: OrderPayload) {
  return request<{ success: boolean; message: string; order: Order; payment: { reference: string; method: string } }>(
    '/orders',
    { method: 'POST', body: JSON.stringify(payload) }
  )
}

export async function fetchMyOrders(): Promise<Order[]> {
  const body = await request<{ data: Order[] }>('/orders')
  return body.data
}

export async function updateOrderStatus(id: string, status: Order['orderStatus']) {
  return request<{ data: Order }>(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

/* ---- Auth ---- */

export interface AuthUser {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'user' | 'admin'
  createdAt?: string
}

export async function login(email: string, password: string) {
  return request<{ token: string; user: AuthUser }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function register(payload: { firstName: string; lastName: string; email: string; password: string }) {
  return request<{ token: string; user: AuthUser }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchMe() {
  return request<{ user: AuthUser }>('/auth/me')
}

/* ---- Admin ---- */

export interface AdminStats {
  usersCount: number
  productsCount: number
  ordersCount: number
  totalRevenue: number
  averageBasket: number
  revenueByDay: { date: string; revenue: number }[]
  statusDistribution: Record<string, number>
  topProducts: { title: string; quantity: number; revenue: number }[]
  recentOrders: Order[]
}

export async function fetchAdminStats() {
  const body = await request<{ data: AdminStats }>('/admin/stats')
  return body.data
}

export async function fetchAdminUsers(): Promise<AuthUser[]> {
  const body = await request<{ data: AuthUser[] }>('/admin/users')
  return body.data
}

export async function updateUserRole(id: string, role: 'user' | 'admin') {
  return request<{ data: AuthUser }>(`/admin/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  })
}

export async function deleteUser(id: string) {
  return request<{ success: boolean }>(`/admin/users/${id}`, { method: 'DELETE' })
}
