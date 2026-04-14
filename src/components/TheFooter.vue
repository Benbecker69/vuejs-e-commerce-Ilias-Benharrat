<script setup lang="ts">
import { RouterLink } from 'vue-router'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <span class="logo">GROVE</span>
        <p>Specialty coffee & botanical goods, crafted for those who take their mornings seriously.</p>
      </div>

      <div class="footer-links">
        <div class="footer-col">
          <h4>Shop</h4>
          <RouterLink to="/products">All Products</RouterLink>
          <RouterLink to="/products">Coffee Beans</RouterLink>
          <RouterLink to="/products">Accessories</RouterLink>
        </div>
        <div class="footer-col">
          <h4>Info</h4>
          <a href="#">About Us</a>
          <a href="#">Sustainability</a>
          <a href="#">Shipping & Returns</a>
        </div>
        <div class="footer-col">
          <h4>Contact</h4>
          <a href="#">hello@grove.coffee</a>
          <a href="#">Instagram</a>
          <a href="#">Newsletter</a>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <p>© {{ year }} Grove Coffee Co. All rights reserved.</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: #1C1C1C;
  color: #BFBFBF;
  margin-top: auto;
}

.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 4rem 2rem 2rem;
  display: flex;
  gap: 4rem;
  flex-wrap: wrap;
}

.footer-brand {
  flex: 1;
  min-width: 220px;
}

.logo {
  font-family: 'Playfair Display', serif;
  font-size: 1.4rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.08em;
}

.footer-brand p {
  margin-top: 1rem;
  font-size: 0.875rem;
  line-height: 1.6;
  color: #888;
  max-width: 260px;
}

.footer-links {
  display: flex;
  gap: 3rem;
  flex-wrap: wrap;
}

.footer-col {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-width: 120px;
}

.footer-col h4 {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #fff;
  margin: 0 0 0.5rem;
}

.footer-col a {
  color: #888;
  text-decoration: none;
  font-size: 0.875rem;
  transition: color 0.2s;
}

.footer-col a:hover {
  color: #fff;
}

.footer-bottom {
  border-top: 1px solid #2E2E2E;
  padding: 1.5rem 2rem;
  text-align: center;
  font-size: 0.8rem;
  color: #555;
}
</style>
