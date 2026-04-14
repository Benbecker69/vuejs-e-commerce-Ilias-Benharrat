<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="notfound">
    <div class="notfound-inner">
      <p class="code">404</p>
      <h1 class="title">Page not found</h1>
      <p class="sub">The page you're looking for doesn't exist or has been moved.</p>
      <RouterLink to="/" class="btn btn-primary">Back to Home</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.notfound {
  padding-top: 68px;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notfound-inner {
  text-align: center;
  padding: 4rem 2rem;
  max-width: 480px;
}

.code {
  font-family: 'Playfair Display', serif;
  font-size: 5rem;
  font-weight: 700;
  color: #3D6B4F;
  margin: 0 0 0.5rem;
  line-height: 1;
}

.title {
  font-family: 'Playfair Display', serif;
  font-size: 2rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0 0 1rem;
}

.sub {
  color: #6B6B6B;
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0 0 2rem;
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
</style>
