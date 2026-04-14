import type { Product } from '../data/products'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

async function handle<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = (body && (body.message as string)) || `Request failed (${res.status})`
    throw new Error(msg)
  }
  return body as T
}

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
  const res = await fetch(`${API_URL}/products`)
  const body = await handle<{ data: ApiProduct[] }>(res)
  return body.data.map(toProduct)
}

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

export async function createOrder(payload: OrderPayload) {
  const res = await fetch(`${API_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle<{ success: boolean; message: string; order: any; payment: any }>(res)
}
