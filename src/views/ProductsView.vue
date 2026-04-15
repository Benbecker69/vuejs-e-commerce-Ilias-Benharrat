<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import SkeletonProductCard from '../components/SkeletonProductCard.vue'
import type { Product } from '../data/products'
import { fetchProducts, ApiError } from '../services/api'
import { useToast } from '../composables/useToast'

const products = ref<Product[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const toast = useToast()

async function load() {
  loading.value = true
  error.value = null
  try {
    products.value = await fetchProducts()
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Erreur inconnue'
    toast.error('Chargement impossible', error.value)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="products-page">
    <div class="page-header">
      <div class="page-header-inner">
        <p class="page-eyebrow">Our Collection</p>
        <h1 class="page-title">All Products</h1>
        <p class="page-subtitle">Specialty coffee, botanical goods, and the tools to brew perfectly.</p>
      </div>
    </div>

    <div class="products-section">
      <div class="products-inner">
        <div v-if="loading">
          <p class="results-count">Chargement des produits…</p>
          <div class="products-grid">
            <SkeletonProductCard v-for="n in 6" :key="n" />
          </div>
        </div>

        <div v-else-if="error" class="error-box">
          <div class="error-icon">⚠</div>
          <h2>Impossible de charger les produits</h2>
          <p>{{ error }}</p>
          <button class="btn-retry" @click="load">Réessayer</button>
        </div>

        <template v-else>
          <p class="results-count">{{ products.length }} produits</p>
          <div class="products-grid">
            <ProductCard v-for="product in products" :key="product.id" :product="product" />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.products-page { padding-top: 68px; min-height: 100vh; }
.page-header { background: #F0EDE8; padding: 4rem 2rem 3rem; }
.page-header-inner { max-width: 1200px; margin: 0 auto; }
.page-eyebrow {
  font-size: 0.75rem; font-weight: 700; letter-spacing: 0.12em;
  text-transform: uppercase; color: #3D6B4F; margin: 0 0 0.75rem;
}
.page-title {
  font-family: 'Playfair Display', serif;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700; color: #1C1C1C; margin: 0 0 0.75rem;
}
.page-subtitle { font-size: 1rem; color: #6B6B6B; margin: 0; max-width: 480px; }
.products-section { padding: 0 2rem 5rem; }
.products-inner { max-width: 1200px; margin: 0 auto; padding-top: 2.5rem; }
.results-count { font-size: 0.82rem; color: #888; margin: 0 0 1.5rem; font-weight: 500; }
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}
.error-box {
  background: #FCE8E7; border: 1px solid #F6C9C7;
  border-radius: 14px; padding: 3rem 2rem;
  text-align: center; max-width: 480px; margin: 2rem auto;
}
.error-icon {
  width: 56px; height: 56px; border-radius: 50%;
  background: #E53935; color: #fff;
  font-size: 1.75rem; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 1.25rem;
}
.error-box h2 {
  font-family: 'Playfair Display', serif;
  font-size: 1.3rem; color: #1C1C1C; margin: 0 0 0.5rem;
}
.error-box p { color: #6B6B6B; margin: 0 0 1.5rem; font-size: 0.9rem; }
.btn-retry {
  background: #3D6B4F; color: #fff;
  padding: 0.7rem 1.75rem; border: none; border-radius: 8px;
  font-size: 0.88rem; font-weight: 600; cursor: pointer;
}
.btn-retry:hover { background: #2d5239; }

@media (max-width: 640px) {
  .page-header { padding: 3rem 1.5rem 2rem; }
  .products-section { padding: 0 1.5rem 3rem; }
}
</style>
