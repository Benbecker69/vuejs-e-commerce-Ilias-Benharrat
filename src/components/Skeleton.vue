<script setup lang="ts">
withDefaults(defineProps<{
  width?: string
  height?: string
  rounded?: string
  circle?: boolean
  block?: boolean
}>(), {
  width: '100%',
  height: '1rem',
  rounded: '6px',
  circle: false,
  block: false,
})
</script>

<template>
  <span
    class="skeleton"
    :class="{ 'skeleton-block': block }"
    :style="{
      width,
      height,
      borderRadius: circle ? '50%' : rounded,
    }"
    aria-hidden="true"
  />
</template>

<style scoped>
.skeleton {
  display: inline-block;
  background: linear-gradient(90deg, #EDE8E1 0%, #F7F4EF 50%, #EDE8E1 100%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}
.skeleton-block { display: block; }
@keyframes shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: -100% 0; }
}
</style>
