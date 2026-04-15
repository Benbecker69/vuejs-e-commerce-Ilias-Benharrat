<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import TheHeader from './components/TheHeader.vue'
import TheFooter from './components/TheFooter.vue'
import ToastContainer from './components/ToastContainer.vue'
import { useAuth } from './composables/useAuth'

const { refresh } = useAuth()
const route = useRoute()

const bareLayout = computed(() => route.path.startsWith('/admin') || route.path === '/auth')

onMounted(() => {
  refresh()
})
</script>

<template>
  <TheHeader />
  <main class="main-content">
    <RouterView />
  </main>
  <TheFooter v-if="!bareLayout" />
  <ToastContainer />
</template>

<style scoped>
.main-content {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
</style>
