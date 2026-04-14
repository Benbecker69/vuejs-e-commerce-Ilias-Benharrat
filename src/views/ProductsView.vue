<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import type { Product } from '../data/products'
import { fetchProducts } from '../services/api'

const products = ref<Product[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    products.value = await fetchProducts()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
})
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
        <p v-if="loading" class="results-count">Loading products…</p>
        <p v-else-if="error" class="results-count" style="color:#E53935">{{ error }}</p>
        <template v-else>
          <p class="results-count">{{ products.length }} products</p>
          <div class="products-grid">
            <ProductCard v-for="product in products" :key="product.id" :product="product" />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.products-page {
  padding-top: 68px;
  min-height: 100vh;
}

.page-header {
  background: #F0EDE8;
  padding: 4rem 2rem 3rem;
}

.page-header-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.page-eyebrow {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #3D6B4F;
  margin: 0 0 0.75rem;
}

.page-title {
  font-family: 'Playfair Display', serif;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
  color: #1C1C1C;
  margin: 0 0 0.75rem;
}

.page-subtitle {
  font-size: 1rem;
  color: #6B6B6B;
  margin: 0;
  max-width: 480px;
}

.products-section {
  padding: 0 2rem 5rem;
}

.products-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding-top: 2.5rem;
}

.results-count {
  font-size: 0.82rem;
  color: #888;
  margin: 0 0 1.5rem;
  font-weight: 500;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

@media (max-width: 640px) {
  .page-header {
    padding: 3rem 1.5rem 2rem;
  }

  .products-section {
    padding: 0 1.5rem 3rem;
  }
}
</style>
