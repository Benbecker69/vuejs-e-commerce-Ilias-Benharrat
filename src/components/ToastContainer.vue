<script setup lang="ts">
import { useToast } from '../composables/useToast'

const { toasts, dismiss } = useToast()

const icons: Record<string, string> = {
  success: '✓',
  error: '!',
  info: 'i',
  warning: '!',
}
</script>

<template>
  <div class="toast-container" aria-live="polite">
    <transition-group name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        :class="['toast', `toast-${t.kind}`]"
        role="alert"
      >
        <div :class="['toast-icon', `toast-icon-${t.kind}`]">{{ icons[t.kind] }}</div>
        <div class="toast-body">
          <p class="toast-title">{{ t.title }}</p>
          <p v-if="t.message" class="toast-msg">{{ t.message }}</p>
        </div>
        <button class="toast-close" aria-label="Close" @click="dismiss(t.id)">×</button>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: 88px;
  right: 24px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 360px;
  pointer-events: none;
}

.toast {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
  background: #fff;
  border-radius: 12px;
  padding: 0.9rem 1rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
  border: 1px solid #ECECEC;
  min-width: 280px;
}

.toast-success { border-left: 4px solid #3D6B4F; }
.toast-error { border-left: 4px solid #E53935; }
.toast-info { border-left: 4px solid #2977C9; }
.toast-warning { border-left: 4px solid #E6A419; }

.toast-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  color: #fff;
  font-weight: 700;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-family: 'Inter', sans-serif;
}

.toast-icon-success { background: #3D6B4F; }
.toast-icon-error { background: #E53935; }
.toast-icon-info { background: #2977C9; }
.toast-icon-warning { background: #E6A419; }

.toast-body { flex: 1; min-width: 0; }
.toast-title {
  font-weight: 600;
  font-size: 0.88rem;
  color: #1C1C1C;
  margin: 0;
}
.toast-msg {
  font-size: 0.82rem;
  color: #6B6B6B;
  margin: 0.15rem 0 0;
  line-height: 1.4;
}

.toast-close {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.3rem;
  color: #B0B0B0;
  line-height: 1;
  padding: 0 0 0 0.25rem;
}
.toast-close:hover { color: #1C1C1C; }

.toast-enter-active, .toast-leave-active {
  transition: all 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.toast-enter-from { opacity: 0; transform: translateX(30px); }
.toast-leave-to { opacity: 0; transform: translateX(30px); }

@media (max-width: 640px) {
  .toast-container {
    left: 12px;
    right: 12px;
    max-width: none;
  }
  .toast { min-width: 0; }
}
</style>
