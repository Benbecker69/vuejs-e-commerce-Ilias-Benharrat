export interface Product {
  id: string
  name: string
  subtitle: string
  description: string
  price: number
  image: string
  badge?: string
}

// Real data now comes from the backend API (see src/services/api.ts).
// This array is kept as an empty fallback / type reference only.
export const products: Product[] = []
