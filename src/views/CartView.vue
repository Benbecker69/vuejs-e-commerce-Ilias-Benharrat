<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useCart } from '../composables/useCart'

const { items, totalItems, totalPrice, removeFromCart, updateQuantity } = useCart()

const shipping = 4.90
const freeShippingThreshold = 40
</script>

<template>
  <div class="cart-page">
    <div class="page-header">
      <div class="page-header-inner">
        <h1 class="page-title">Your Cart</h1>
        <p v-if="totalItems > 0" class="page-subtitle">{{ totalItems }} item{{ totalItems > 1 ? 's' : '' }}</p>
      </div>
    </div>

    <div class="cart-content">
      <div class="cart-inner">
        <div v-if="items.length === 0" class="empty-cart">
          <div class="empty-icon">☕</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <RouterLink to="/products" class="btn btn-primary">Browse Products</RouterLink>
        </div>

        <template v-else>
          <div class="cart-layout">
            <div class="cart-items">
              <div
                v-for="item in items"
                :key="item.product.id"
                class="cart-item"
              >
                <div class="item-image-wrap">
                  <img :src="item.product.image" :alt="item.product.name" class="item-image" />
                </div>
                <div class="item-info">
                  <p class="item-subtitle">{{ item.product.subtitle }}</p>
                  <h3 class="item-name">{{ item.product.name }}</h3>
                  <p class="item-price-mobile">€{{ item.product.price.toFixed(2) }}</p>
                </div>
                <div class="item-quantity">
                  <button class="qty-btn" @click="updateQuantity(item.product.id, item.quantity - 1)">−</button>
                  <span class="qty-value">{{ item.quantity }}</span>
                  <button class="qty-btn" @click="updateQuantity(item.product.id, item.quantity + 1)">+</button>
                </div>
                <p class="item-price">€{{ (item.product.price * item.quantity).toFixed(2) }}</p>
                <button class="item-remove" @click="removeFromCart(item.product.id)" aria-label="Remove item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            <aside class="cart-summary">
              <h2 class="summary-title">Order Summary</h2>

              <div v-if="totalPrice < freeShippingThreshold" class="shipping-progress">
                <p class="shipping-info">
                  Add <strong>€{{ (freeShippingThreshold - totalPrice).toFixed(2) }}</strong> more for free shipping
                </p>
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: Math.min((totalPrice / freeShippingThreshold) * 100, 100) + '%' }"></div>
                </div>
              </div>
              <div v-else class="shipping-free">
                Free shipping unlocked!
              </div>

              <div class="summary-lines">
                <div class="summary-line">
                  <span>Subtotal</span>
                  <span>€{{ totalPrice.toFixed(2) }}</span>
                </div>
                <div class="summary-line">
                  <span>Shipping</span>
                  <span v-if="totalPrice >= freeShippingThreshold" class="free-label">Free</span>
                  <span v-else>€{{ shipping.toFixed(2) }}</span>
                </div>
                <div class="summary-line total">
                  <span>Total</span>
                  <span>€{{ (totalPrice >= freeShippingThreshold ? totalPrice : totalPrice + shipping).toFixed(2) }}</span>
                </div>
              </div>

              <RouterLink to="/checkout" class="btn btn-primary btn-full">Proceed to Checkout</RouterLink>
              <RouterLink to="/products" class="continue-link">← Continue Shopping</RouterLink>
            </aside>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-page {
  padding-top: 68px;
  min-height: 100vh;
}

.page-header {
  background: #F0EDE8;
  padding: 3rem 2rem 2.5rem;
}

.page-header-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-family: 'Playfair Display', serif;
  font-size: clamp(2rem, 4vw, 2.8rem);
  font-weight: 700;
  color: #1C1C1C;
  margin: 0 0 0.35rem;
}

.page-subtitle {
  color: #6B6B6B;
  margin: 0;
  font-size: 0.9rem;
}

.cart-content {
  padding: 2.5rem 2rem 5rem;
}

.cart-inner {
  max-width: 1200px;
  margin: 0 auto;
}

/* EMPTY */
.empty-cart {
  text-align: center;
  padding: 5rem 2rem;
}

.empty-icon {
  font-size: 3.5rem;
  margin-bottom: 1.5rem;
}

.empty-cart h2 {
  font-family: 'Playfair Display', serif;
  font-size: 1.8rem;
  color: #1C1C1C;
  margin: 0 0 0.5rem;
}

.empty-cart p {
  color: #6B6B6B;
  margin: 0 0 2rem;
}

/* LAYOUT */
.cart-layout {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 2.5rem;
  align-items: start;
}

/* ITEMS */
.cart-items {
  display: flex;
  flex-direction: column;
  gap: 0;
  border: 1px solid #EBEBEB;
  border-radius: 12px;
  overflow: hidden;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  background: #fff;
  border-bottom: 1px solid #F0F0F0;
}

.cart-item:last-child {
  border-bottom: none;
}

.item-image-wrap {
  width: 88px;
  height: 72px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.item-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-subtitle {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #3D6B4F;
  margin: 0 0 0.2rem;
}

.item-name {
  font-family: 'Playfair Display', serif;
  font-size: 0.95rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-price-mobile {
  display: none;
  font-size: 0.88rem;
  color: #6B6B6B;
  margin: 0.25rem 0 0;
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  border: 1.5px solid #E0E0E0;
  border-radius: 8px;
  padding: 0.3rem 0.5rem;
}

.qty-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  color: #3D6B4F;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.15s;
}

.qty-btn:hover {
  background: #F0EDE8;
}

.qty-value {
  min-width: 20px;
  text-align: center;
  font-size: 0.9rem;
  font-weight: 600;
}

.item-price {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1C1C1C;
  min-width: 60px;
  text-align: right;
  margin: 0;
}

.item-remove {
  background: none;
  border: none;
  cursor: pointer;
  color: #BDBDBD;
  padding: 4px;
  border-radius: 4px;
  transition: color 0.2s;
  display: flex;
}

.item-remove:hover {
  color: #E53935;
}

/* SUMMARY */
.cart-summary {
  background: #fff;
  border: 1px solid #EBEBEB;
  border-radius: 12px;
  padding: 1.75rem;
  position: sticky;
  top: 88px;
}

.summary-title {
  font-family: 'Playfair Display', serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0 0 1.5rem;
}

.shipping-progress {
  background: #F7F4EF;
  border-radius: 8px;
  padding: 0.85rem;
  margin-bottom: 1.5rem;
}

.shipping-info {
  font-size: 0.8rem;
  color: #4B4B4B;
  margin: 0 0 0.5rem;
}

.progress-bar {
  height: 4px;
  background: #E0DDD8;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #3D6B4F;
  border-radius: 4px;
  transition: width 0.4s;
}

.shipping-free {
  background: #EAF4EC;
  color: #2A5E3C;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.65rem 0.85rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  text-align: center;
}

.summary-lines {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.75rem;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: #4B4B4B;
}

.summary-line.total {
  font-size: 1.05rem;
  font-weight: 700;
  color: #1C1C1C;
  padding-top: 0.75rem;
  border-top: 1px solid #EBEBEB;
}

.free-label {
  color: #3D6B4F;
  font-weight: 600;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.85rem 2rem;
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
}

.btn-full {
  width: 100%;
}

.continue-link {
  display: block;
  text-align: center;
  margin-top: 1rem;
  font-size: 0.82rem;
  color: #888;
  text-decoration: none;
  transition: color 0.2s;
}

.continue-link:hover {
  color: #3D6B4F;
}

@media (max-width: 900px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }

  .cart-summary {
    position: static;
  }
}

@media (max-width: 640px) {
  .cart-content {
    padding: 1.5rem 1rem 3rem;
  }

  .item-price {
    display: none;
  }

  .item-price-mobile {
    display: block;
  }
}
</style>
