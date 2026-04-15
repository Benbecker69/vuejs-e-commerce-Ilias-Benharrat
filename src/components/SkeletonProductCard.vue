<script setup lang="ts">
import Skeleton from './Skeleton.vue'
</script>

<template>
  <article class="skeleton-card">
    <Skeleton block height="100%" rounded="0" />
    <div class="body">
      <Skeleton width="40%" height="0.7rem" />
      <Skeleton width="80%" height="1.1rem" />
      <Skeleton width="95%" height="0.8rem" />
      <Skeleton width="90%" height="0.8rem" />
      <div class="footer">
        <Skeleton width="60px" height="1rem" />
        <Skeleton width="100px" height="2rem" rounded="8px" />
      </div>
    </div>
  </article>
</template>

<style scoped>
.skeleton-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
}
.skeleton-card > :first-child {
  aspect-ratio: 4/3;
}
.body {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.75rem;
}
</style>
