import { reactive, computed } from 'vue'
import type { Product } from '../data/products'

export interface CartItem {
  product: Product
  quantity: number
}

const STORAGE_KEY = 'grove_cart'

function loadFromStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const items = reactive<CartItem[]>(loadFromStorage())

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function useCart() {
  const totalItems = computed(() =>
    items.reduce((sum, item) => sum + item.quantity, 0)
  )

  const totalPrice = computed(() =>
    items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  )

  function addToCart(product: Product) {
    const existing = items.find((i) => i.product.id === product.id)
    if (existing) {
      existing.quantity++
    } else {
      items.push({ product, quantity: 1 })
    }
    persist()
  }

  function removeFromCart(productId: number) {
    const index = items.findIndex((i) => i.product.id === productId)
    if (index !== -1) {
      items.splice(index, 1)
      persist()
    }
  }

  function updateQuantity(productId: number, quantity: number) {
    const item = items.find((i) => i.product.id === productId)
    if (item) {
      if (quantity <= 0) {
        removeFromCart(productId)
      } else {
        item.quantity = quantity
        persist()
      }
    }
  }

  function clearCart() {
    items.splice(0, items.length)
    persist()
  }

  return { items, totalItems, totalPrice, addToCart, removeFromCart, updateQuantity, clearCart }
}
