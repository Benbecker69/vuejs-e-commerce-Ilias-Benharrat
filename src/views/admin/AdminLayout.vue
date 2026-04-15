<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuth } from '../../composables/useAuth'
import { useToast } from '../../composables/useToast'

const router = useRouter()
const { state, signOut } = useAuth()
const toast = useToast()

function handleLogout() {
  signOut()
  toast.info('Déconnecté', 'À bientôt !')
  router.push('/')
}
</script>

<template>
  <div class="admin-shell">
    <aside class="sidebar">
      <div class="brand-row">
        <RouterLink to="/" class="brand">GROVE</RouterLink>
        <span class="pill">Admin</span>
      </div>
      <nav class="nav">
        <RouterLink to="/admin" class="nav-link" exact-active-class="active">
          <span class="ico">📊</span> Dashboard
        </RouterLink>
        <RouterLink to="/admin/users" class="nav-link" active-class="active">
          <span class="ico">👥</span> Utilisateurs
        </RouterLink>
        <RouterLink to="/admin/orders" class="nav-link" active-class="active">
          <span class="ico">🧾</span> Commandes
        </RouterLink>
      </nav>
      <div class="bottom">
        <RouterLink to="/" class="nav-link subtle">← Retour boutique</RouterLink>
        <div class="me">
          <div class="avatar">{{ state.user?.firstName?.[0] }}{{ state.user?.lastName?.[0] }}</div>
          <div class="me-info">
            <p class="me-name">{{ state.user?.firstName }} {{ state.user?.lastName }}</p>
            <p class="me-mail">{{ state.user?.email }}</p>
          </div>
          <button class="logout" @click="handleLogout" title="Déconnexion">⎋</button>
        </div>
      </div>
    </aside>

    <main class="admin-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 240px 1fr;
  background: #F7F4EF;
}
.sidebar {
  background: #1C1C1C;
  color: #BFBFBF;
  padding: 1.25rem;
  display: flex; flex-direction: column;
  position: sticky; top: 0; height: 100vh;
}
.brand-row { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 2rem; }
.brand {
  font-family: 'Playfair Display', serif;
  color: #fff;
  text-decoration: none;
  font-weight: 700; letter-spacing: 0.08em; font-size: 1.15rem;
}
.pill {
  background: #3D6B4F; color: #fff;
  font-size: 0.65rem; font-weight: 700; letter-spacing: 0.08em;
  padding: 2px 8px; border-radius: 4px; text-transform: uppercase;
}
.nav { display: flex; flex-direction: column; gap: 0.25rem; flex: 1; }
.nav-link {
  display: flex; align-items: center; gap: 0.7rem;
  padding: 0.7rem 0.85rem; border-radius: 8px;
  font-size: 0.88rem; color: #BFBFBF; text-decoration: none;
  transition: background 0.2s, color 0.2s;
}
.nav-link:hover { background: #2A2A2A; color: #fff; }
.nav-link.active { background: #3D6B4F; color: #fff; }
.ico { font-size: 0.95rem; }
.subtle { font-size: 0.8rem; color: #888; margin-top: 0.5rem; }

.bottom { display: flex; flex-direction: column; gap: 0.5rem; }
.me {
  display: flex; align-items: center; gap: 0.6rem;
  padding: 0.75rem; background: #2A2A2A; border-radius: 10px;
  margin-top: 0.5rem;
}
.avatar {
  width: 34px; height: 34px; border-radius: 50%;
  background: #3D6B4F; color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; font-weight: 700; flex-shrink: 0;
}
.me-info { flex: 1; min-width: 0; }
.me-name { color: #fff; font-size: 0.8rem; font-weight: 600; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.me-mail { color: #888; font-size: 0.7rem; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.logout {
  background: none; border: none; color: #888; font-size: 1.1rem;
  cursor: pointer; padding: 0.25rem;
}
.logout:hover { color: #fff; }

.admin-main { padding: 2rem 2.5rem; max-width: 1400px; }

@media (max-width: 820px) {
  .admin-shell { grid-template-columns: 1fr; }
  .sidebar { position: static; height: auto; }
  .admin-main { padding: 1.5rem; }
}
</style>
