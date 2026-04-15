<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import SkeletonProductCard from '../components/SkeletonProductCard.vue'
import type { Product } from '../data/products'
import { fetchProducts, ApiError } from '../services/api'
import { useToast } from '../composables/useToast'

const featured = ref<Product[]>([])
const loading = ref(true)
const toast = useToast()

onMounted(async () => {
  try {
    const all = await fetchProducts()
    featured.value = all.slice(0, 3)
  } catch (e) {
    const msg = e instanceof ApiError ? e.message : 'Erreur inconnue'
    toast.error('Produits indisponibles', msg)
  } finally {
    loading.value = false
  }
})

const perks = [
  {
    icon: '🌿',
    title: 'Ethically Sourced',
    text: 'Every bean we carry is direct-trade, ensuring fair pay and sustainable farming practices.',
  },
  {
    icon: '📦',
    title: 'Free Shipping',
    text: 'Complimentary delivery on all orders over €40. Fresh to your door in 2–3 business days.',
  },
  {
    icon: '☕',
    title: 'Roasted to Order',
    text: 'We roast weekly in small batches so your coffee arrives at peak freshness, every time.',
  },
  {
    icon: '♻️',
    title: 'Zero-Waste Packaging',
    text: 'All our bags are compostable and we use minimal, recycled materials throughout.',
  },
]
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-content">
        <p class="hero-eyebrow">Specialty Coffee & Botanicals</p>
        <h1 class="hero-title">Wake up to<br />something better.</h1>
        <p class="hero-subtitle">
          Curated single origins, handcrafted gear, and botanical wellness — all under one roof.
        </p>
        <div class="hero-actions">
          <RouterLink to="/products" class="btn btn-primary">Shop Now</RouterLink>
          <a href="#featured" class="btn btn-outline">Our Story</a>
        </div>
      </div>
      <div class="hero-image-wrap">
        <img
          src="https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=900"
          alt="Specialty coffee beans"
          class="hero-image"
        />
      </div>
    </section>

    <section class="featured" id="featured">
      <div class="section-inner">
        <div class="section-header">
          <p class="section-eyebrow">Handpicked for you</p>
          <h2 class="section-title">Featured Products</h2>
        </div>
        <div class="products-grid">
          <template v-if="loading">
            <SkeletonProductCard v-for="n in 3" :key="n" />
          </template>
          <ProductCard v-else v-for="product in featured" :key="product.id" :product="product" />
        </div>
        <div class="section-cta">
          <RouterLink to="/products" class="btn btn-outline">View All Products</RouterLink>
        </div>
      </div>
    </section>

    <section class="perks">
      <div class="section-inner">
        <div class="perks-grid">
          <div v-for="perk in perks" :key="perk.title" class="perk-card">
            <span class="perk-icon">{{ perk.icon }}</span>
            <h3 class="perk-title">{{ perk.title }}</h3>
            <p class="perk-text">{{ perk.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="banner">
      <div class="banner-inner">
        <div class="banner-text">
          <p class="banner-eyebrow">New in store</p>
          <h2 class="banner-title">Ceremonial Matcha<br />from Uji, Japan</h2>
          <p class="banner-subtitle">First harvest, shade-grown, stone-milled. The ritual starts here.</p>
          <RouterLink to="/products" class="btn btn-white">Discover Matcha</RouterLink>
        </div>
        <div class="banner-image-wrap">
          <img
            src="https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=700"
            alt="Ceremonial matcha"
            class="banner-image"
          />
        </div>
      </div>
    </section>

    <section class="newsletter">
      <div class="section-inner newsletter-inner">
        <div>
          <h2 class="newsletter-title">Join the Grove community</h2>
          <p class="newsletter-sub">Early access to new arrivals, brewing guides, and a 10% welcome discount.</p>
        </div>
        <form class="newsletter-form" @submit.prevent>
          <input type="email" placeholder="Your email address" class="newsletter-input" />
          <button type="submit" class="btn btn-primary">Subscribe</button>
        </form>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  padding-top: 68px;
}

/* HERO */
.hero {
  min-height: calc(100vh - 68px);
  display: flex;
  align-items: center;
  padding: 4rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
  gap: 4rem;
}

.hero-content {
  flex: 1;
  max-width: 520px;
}

.hero-eyebrow {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #3D6B4F;
  margin: 0 0 1.25rem;
}

.hero-title {
  font-family: 'Playfair Display', serif;
  font-size: clamp(2.8rem, 5vw, 4.2rem);
  font-weight: 700;
  line-height: 1.1;
  color: #1C1C1C;
  margin: 0 0 1.25rem;
}

.hero-subtitle {
  font-size: 1.05rem;
  line-height: 1.6;
  color: #5A5A5A;
  margin: 0 0 2.5rem;
  max-width: 420px;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.hero-image-wrap {
  flex: 1;
  max-width: 540px;
  border-radius: 20px;
  overflow: hidden;
  aspect-ratio: 4/3;
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* BUTTONS */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.8rem 2rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;
  border: 1.5px solid transparent;
}

.btn-primary {
  background: #3D6B4F;
  color: #fff;
  border-color: #3D6B4F;
}

.btn-primary:hover {
  background: #2d5239;
  border-color: #2d5239;
}

.btn-outline {
  background: transparent;
  color: #3D6B4F;
  border-color: #3D6B4F;
}

.btn-outline:hover {
  background: #3D6B4F;
  color: #fff;
}

.btn-white {
  background: #fff;
  color: #1C1C1C;
  border-color: #fff;
}

.btn-white:hover {
  background: #F0EDE8;
}

/* SECTIONS */
.section-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 5rem 2rem;
}

.section-header {
  text-align: center;
  margin-bottom: 3rem;
}

.section-eyebrow {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #3D6B4F;
  margin: 0 0 0.75rem;
}

.section-title {
  font-family: 'Playfair Display', serif;
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  font-weight: 700;
  color: #1C1C1C;
  margin: 0;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.section-cta {
  text-align: center;
  margin-top: 3rem;
}

/* PERKS */
.perks {
  background: #F0EDE8;
}

.perks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 2rem;
}

.perk-card {
  text-align: center;
  padding: 2rem 1.5rem;
}

.perk-icon {
  font-size: 2rem;
  display: block;
  margin-bottom: 1rem;
}

.perk-title {
  font-family: 'Playfair Display', serif;
  font-size: 1.05rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0 0 0.5rem;
}

.perk-text {
  font-size: 0.855rem;
  color: #6B6B6B;
  line-height: 1.6;
  margin: 0;
}

/* BANNER */
.banner {
  background: #1C1C1C;
  overflow: hidden;
}

.banner-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 5rem 2rem;
  display: flex;
  align-items: center;
  gap: 4rem;
}

.banner-text {
  flex: 1;
}

.banner-eyebrow {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #7EAF8A;
  margin: 0 0 1rem;
}

.banner-title {
  font-family: 'Playfair Display', serif;
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  font-weight: 700;
  color: #fff;
  margin: 0 0 1rem;
  line-height: 1.2;
}

.banner-subtitle {
  color: #888;
  line-height: 1.6;
  margin: 0 0 2rem;
  font-size: 0.95rem;
}

.banner-image-wrap {
  flex: 1;
  max-width: 480px;
  border-radius: 16px;
  overflow: hidden;
  aspect-ratio: 4/3;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* NEWSLETTER */
.newsletter {
  background: #3D6B4F;
}

.newsletter-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 3rem;
  flex-wrap: wrap;
}

.newsletter-title {
  font-family: 'Playfair Display', serif;
  font-size: 1.8rem;
  font-weight: 700;
  color: #fff;
  margin: 0 0 0.5rem;
}

.newsletter-sub {
  color: #A8CBAE;
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.5;
}

.newsletter-form {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.newsletter-input {
  padding: 0.8rem 1.25rem;
  border: 1.5px solid rgba(255,255,255,0.3);
  border-radius: 8px;
  background: rgba(255,255,255,0.1);
  color: #fff;
  font-size: 0.9rem;
  outline: none;
  min-width: 240px;
  transition: border-color 0.2s;
}

.newsletter-input::placeholder {
  color: rgba(255,255,255,0.5);
}

.newsletter-input:focus {
  border-color: rgba(255,255,255,0.7);
}

@media (max-width: 768px) {
  .hero {
    flex-direction: column;
    min-height: auto;
    padding: 3rem 1.5rem;
    gap: 2.5rem;
  }

  .hero-image-wrap {
    width: 100%;
    max-width: none;
  }

  .banner-inner {
    flex-direction: column;
    padding: 3rem 1.5rem;
  }

  .banner-image-wrap {
    width: 100%;
    max-width: none;
  }

  .newsletter-inner {
    flex-direction: column;
    align-items: flex-start;
  }

  .newsletter-form {
    width: 100%;
  }

  .newsletter-input {
    flex: 1;
    min-width: 0;
  }
}
</style>
