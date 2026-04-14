<script setup lang="ts">
import TheHeader from './components/TheHeader.vue'
import TheFooter from './components/TheFooter.vue'
</script>

<template>
  <TheHeader />
  <main class="main-content">
    <RouterView />
  </main>
  <TheFooter />
</template>

<style scoped>
.main-content {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
</style>
