<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useCart } from '../composables/useCart'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'

const { totalItems } = useCart()
const { state, isAuthenticated, isAdmin, signOut } = useAuth()
const toast = useToast()
const route = useRoute()
const router = useRouter()
const scrolled = ref(false)
const menuOpen = ref(false)
const userMenuOpen = ref(false)

const hideHeader = computed(() => route.path.startsWith('/admin') || route.path === '/auth')

function onScroll() {
  scrolled.value = window.scrollY > 40
}

function closeMenus() {
  menuOpen.value = false
  userMenuOpen.value = false
}

function handleLogout() {
  signOut()
  closeMenus()
  toast.info('Déconnecté', 'À bientôt !')
  router.push('/')
}

onMounted(() => window.addEventListener('scroll', onScroll))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <header v-if="!hideHeader" :class="['site-header', { scrolled }]">
    <div class="header-inner">
      <RouterLink to="/" class="logo">GROVE</RouterLink>

      <nav class="nav-links" :class="{ open: menuOpen }">
        <RouterLink to="/" :class="{ active: route.path === '/' }" @click="closeMenus">Home</RouterLink>
        <RouterLink to="/products" :class="{ active: route.path === '/products' }" @click="closeMenus">Shop</RouterLink>

        <div v-if="isAuthenticated" class="user-menu" @click.stop>
          <button class="user-btn" @click="userMenuOpen = !userMenuOpen">
            <span class="avatar">{{ state.user?.firstName?.[0] }}{{ state.user?.lastName?.[0] }}</span>
            <span class="user-name">{{ state.user?.firstName }}</span>
            <span class="caret">▾</span>
          </button>
          <div v-if="userMenuOpen" class="dropdown">
            <RouterLink to="/account" class="dropdown-item" @click="closeMenus">
              <span class="ico">👤</span> Mon compte
            </RouterLink>
            <RouterLink v-if="isAdmin" to="/admin" class="dropdown-item" @click="closeMenus">
              <span class="ico">⚙️</span> Admin
            </RouterLink>
            <button class="dropdown-item danger" @click="handleLogout">
              <span class="ico">⎋</span> Se déconnecter
            </button>
          </div>
        </div>
        <RouterLink v-else to="/auth" class="login-link" @click="closeMenus">Connexion</RouterLink>

        <RouterLink to="/cart" class="cart-link" @click="closeMenus">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 01-8 0" />
          </svg>
          <span v-if="totalItems > 0" class="cart-badge">{{ totalItems }}</span>
        </RouterLink>
      </nav>

      <button class="burger" @click="menuOpen = !menuOpen" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  transition: background 0.3s, box-shadow 0.3s; padding: 0 2rem;
}
.site-header.scrolled { background: #fff; box-shadow: 0 1px 0 rgba(0,0,0,0.08); }
.header-inner {
  max-width: 1200px; margin: 0 auto; height: 68px;
  display: flex; align-items: center; justify-content: space-between;
}
.logo {
  font-family: 'Playfair Display', serif; font-size: 1.5rem; font-weight: 700;
  color: #1C1C1C; text-decoration: none; letter-spacing: 0.08em;
}
.nav-links { display: flex; align-items: center; gap: 2rem; }
.nav-links a {
  text-decoration: none; color: #4B4B4B; font-size: 0.875rem;
  font-weight: 500; letter-spacing: 0.04em; transition: color 0.2s;
}
.nav-links a:hover, .nav-links a.active { color: #3D6B4F; }

.login-link {
  padding: 0.45rem 1rem; border: 1.5px solid #3D6B4F; border-radius: 8px;
  color: #3D6B4F !important; font-weight: 600;
}
.login-link:hover { background: #3D6B4F; color: #fff !important; }

.user-menu { position: relative; }
.user-btn {
  display: flex; align-items: center; gap: 0.5rem;
  background: none; border: none; cursor: pointer;
  padding: 0.3rem 0.55rem; border-radius: 8px; transition: background 0.2s;
}
.user-btn:hover { background: #F0EDE8; }
.avatar {
  width: 28px; height: 28px; border-radius: 50%;
  background: #3D6B4F; color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.72rem; font-weight: 700;
}
.user-name { font-size: 0.85rem; color: #1C1C1C; font-weight: 600; }
.caret { font-size: 0.7rem; color: #888; }

.dropdown {
  position: absolute; top: calc(100% + 8px); right: 0;
  background: #fff; border: 1px solid #EBEBEB; border-radius: 10px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
  min-width: 200px; padding: 0.4rem; z-index: 110;
}
.dropdown-item {
  display: flex; align-items: center; gap: 0.65rem;
  padding: 0.6rem 0.75rem; border-radius: 6px;
  font-size: 0.85rem; color: #1C1C1C !important;
  width: 100%; text-align: left; background: none; border: none; cursor: pointer;
  font-family: inherit;
}
.dropdown-item:hover { background: #F7F4EF; }
.dropdown-item.danger { color: #E53935 !important; }
.ico { font-size: 0.95rem; }

.cart-link { position: relative; display: flex; align-items: center; }
.cart-badge {
  position: absolute; top: -8px; right: -10px;
  background: #3D6B4F; color: #fff; border-radius: 50%;
  width: 18px; height: 18px; font-size: 0.65rem; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}

.burger {
  display: none; flex-direction: column; gap: 5px;
  background: none; border: none; cursor: pointer; padding: 4px;
}
.burger span { display: block; width: 22px; height: 2px; background: #1C1C1C; border-radius: 2px; }

@media (max-width: 780px) {
  .burger { display: flex; }
  .nav-links {
    display: none; position: absolute; top: 68px; left: 0; right: 0;
    background: #fff; flex-direction: column; gap: 0;
    padding: 1rem 0; box-shadow: 0 8px 24px rgba(0,0,0,0.08);
    align-items: stretch;
  }
  .nav-links.open { display: flex; }
  .nav-links a, .user-btn, .login-link { padding: 0.85rem 2rem; font-size: 1rem; border-radius: 0; }
  .user-menu { width: 100%; }
  .dropdown { position: static; box-shadow: none; border: none; margin: 0 1rem; }
}
</style>
