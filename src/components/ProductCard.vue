<script setup lang="ts">
import { ref } from 'vue'
import type { Product } from '../data/products'
import { useCart } from '../composables/useCart'

defineProps<{ product: Product }>()

const { addToCart } = useCart()
const added = ref(false)

function handleAdd(product: Product) {
  addToCart(product)
  added.value = true
  setTimeout(() => { added.value = false }, 1400)
}
</script>

<template>
  <article class="product-card">
    <div class="card-image-wrap">
      <img :src="product.image" :alt="product.name" class="card-image" loading="lazy" />
      <span v-if="product.badge" class="badge">{{ product.badge }}</span>
    </div>
    <div class="card-body">
      <p class="card-subtitle">{{ product.subtitle }}</p>
      <h3 class="card-name">{{ product.name }}</h3>
      <p class="card-description">{{ product.description }}</p>
      <div class="card-footer">
        <span class="card-price">€{{ product.price.toFixed(2) }}</span>
        <button
          class="btn-add"
          :class="{ added }"
          @click="handleAdd(product)"
        >
          <span v-if="!added">Add to Cart</span>
          <span v-else>Added ✓</span>
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.25s, box-shadow 0.25s;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.1);
}

.card-image-wrap {
  position: relative;
  aspect-ratio: 4/3;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s;
}

.product-card:hover .card-image {
  transform: scale(1.04);
}

.badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: #3D6B4F;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 3px 10px;
  border-radius: 20px;
}

.card-body {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 0.25rem;
}

.card-subtitle {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #3D6B4F;
  margin: 0;
}

.card-name {
  font-family: 'Playfair Display', serif;
  font-size: 1.1rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0.25rem 0;
}

.card-description {
  font-size: 0.83rem;
  color: #6B6B6B;
  line-height: 1.55;
  margin: 0.25rem 0 0;
  flex: 1;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1.25rem;
}

.card-price {
  font-size: 1.15rem;
  font-weight: 700;
  color: #1C1C1C;
}

.btn-add {
  padding: 0.55rem 1.2rem;
  border-radius: 8px;
  border: 1.5px solid #3D6B4F;
  background: transparent;
  color: #3D6B4F;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  white-space: nowrap;
}

.btn-add:hover,
.btn-add.added {
  background: #3D6B4F;
  color: #fff;
}
</style>
