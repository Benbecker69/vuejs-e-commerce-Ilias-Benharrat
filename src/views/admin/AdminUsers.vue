<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  fetchAdminUsers, updateUserRole, deleteUser, ApiError,
  type AuthUser,
} from '../../services/api'
import { useAuth } from '../../composables/useAuth'
import { useToast } from '../../composables/useToast'
import Skeleton from '../../components/Skeleton.vue'

const { state } = useAuth()
const toast = useToast()

const users = ref<AuthUser[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const search = ref('')
const busyId = ref<string | null>(null)
const confirmingId = ref<string | null>(null)

async function load() {
  loading.value = true
  error.value = null
  try {
    users.value = await fetchAdminUsers()
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Erreur inconnue'
    toast.error('Chargement impossible', error.value)
  } finally {
    loading.value = false
  }
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return users.value
  return users.value.filter(
    (u) => u.email.toLowerCase().includes(q)
      || u.firstName.toLowerCase().includes(q)
      || u.lastName.toLowerCase().includes(q)
  )
})

async function toggleRole(user: AuthUser) {
  const next = user.role === 'admin' ? 'user' : 'admin'
  busyId.value = user.id
  try {
    const res = await updateUserRole(user.id, next)
    Object.assign(user, res.data)
    toast.success('Rôle mis à jour', `${user.firstName} est maintenant ${next}.`)
  } catch (e) {
    toast.error('Échec', e instanceof ApiError ? e.message : 'Erreur inconnue')
  } finally {
    busyId.value = null
  }
}

function askDelete(id: string) { confirmingId.value = id }
function cancelDelete() { confirmingId.value = null }

async function confirmDelete(user: AuthUser) {
  busyId.value = user.id
  try {
    await deleteUser(user.id)
    users.value = users.value.filter((u) => u.id !== user.id)
    toast.success('Utilisateur supprimé', `${user.email} a été supprimé.`)
  } catch (e) {
    toast.error('Suppression impossible', e instanceof ApiError ? e.message : 'Erreur inconnue')
  } finally {
    busyId.value = null
    confirmingId.value = null
  }
}

function formatDate(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(load)
</script>

<template>
  <div class="page">
    <header class="head">
      <div>
        <p class="eyebrow">Utilisateurs</p>
        <h1 class="title">Gestion des comptes</h1>
      </div>
      <input v-model="search" type="text" placeholder="Rechercher par nom ou email…" class="search" />
    </header>

    <div v-if="error && !users.length" class="error-box">
      <p>{{ error }}</p>
      <button class="btn" @click="load">Réessayer</button>
    </div>

    <div v-else class="table-card">
      <table class="table">
        <thead>
          <tr>
            <th>Utilisateur</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Inscrit le</th>
            <th class="right">Actions</th>
          </tr>
        </thead>
        <tbody v-if="loading">
          <tr v-for="n in 5" :key="n">
            <td><Skeleton width="140px" /></td>
            <td><Skeleton width="180px" /></td>
            <td><Skeleton width="60px" height="1.2rem" rounded="999px" /></td>
            <td><Skeleton width="80px" /></td>
            <td class="right"><Skeleton width="100px" height="1.6rem" rounded="8px" /></td>
          </tr>
        </tbody>
        <tbody v-else-if="filtered.length">
          <tr v-for="u in filtered" :key="u.id" :class="{ busy: busyId === u.id }">
            <td>
              <div class="who">
                <div class="avatar">{{ u.firstName[0] }}{{ u.lastName[0] }}</div>
                <span>{{ u.firstName }} {{ u.lastName }}</span>
                <span v-if="u.id === state.user?.id" class="me-tag">vous</span>
              </div>
            </td>
            <td class="mono">{{ u.email }}</td>
            <td>
              <span :class="['role-pill', 'role-' + u.role]">{{ u.role }}</span>
            </td>
            <td class="muted">{{ formatDate(u.createdAt) }}</td>
            <td class="right">
              <template v-if="confirmingId === u.id">
                <button class="btn ghost" @click="cancelDelete">Annuler</button>
                <button class="btn danger" :disabled="busyId === u.id" @click="confirmDelete(u)">
                  {{ busyId === u.id ? '…' : 'Confirmer' }}
                </button>
              </template>
              <template v-else>
                <button
                  class="btn ghost"
                  :disabled="busyId === u.id || u.id === state.user?.id"
                  @click="toggleRole(u)"
                  :title="u.id === state.user?.id ? 'Vous ne pouvez pas modifier votre rôle' : ''"
                >
                  {{ u.role === 'admin' ? '↓ Retirer admin' : '↑ Passer admin' }}
                </button>
                <button
                  class="btn danger-ghost"
                  :disabled="u.id === state.user?.id"
                  @click="askDelete(u.id)"
                  :title="u.id === state.user?.id ? 'Vous ne pouvez pas vous supprimer' : 'Supprimer'"
                >
                  Supprimer
                </button>
              </template>
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr><td colspan="5" class="empty">Aucun utilisateur ne correspond.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 1.5rem; }
.head { display: flex; justify-content: space-between; align-items: flex-end; gap: 1rem; flex-wrap: wrap; }
.eyebrow {
  font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em;
  text-transform: uppercase; color: #3D6B4F; margin: 0 0 0.4rem;
}
.title { font-family: 'Playfair Display', serif; font-size: 2rem; color: #1C1C1C; margin: 0; }
.search {
  padding: 0.6rem 0.9rem; border: 1.5px solid #E0DDD8; border-radius: 8px;
  font-size: 0.88rem; min-width: 260px; outline: none; background: #fff;
}
.search:focus { border-color: #3D6B4F; }

.table-card {
  background: #fff; border: 1px solid #EBEBEB; border-radius: 12px; overflow: hidden;
}
.table { width: 100%; border-collapse: collapse; }
.table th, .table td { padding: 0.85rem 1.1rem; text-align: left; font-size: 0.88rem; }
.table th {
  background: #FAFAF8; color: #6B6B6B; font-weight: 600;
  font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em;
  border-bottom: 1px solid #EBEBEB;
}
.table tbody tr { border-bottom: 1px solid #F5F5F5; transition: background 0.15s; }
.table tbody tr:last-child { border-bottom: none; }
.table tbody tr:hover { background: #FAFAF8; }
.table tbody tr.busy { opacity: 0.5; }
.right { text-align: right; white-space: nowrap; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #4B4B4B; font-size: 0.82rem; }
.muted { color: #6B6B6B; }

.who { display: flex; align-items: center; gap: 0.7rem; }
.avatar {
  width: 32px; height: 32px; border-radius: 50%;
  background: #EDE8E1; color: #1C1C1C;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.72rem; font-weight: 700;
}
.me-tag {
  background: #3D6B4F; color: #fff;
  font-size: 0.65rem; font-weight: 700;
  padding: 2px 6px; border-radius: 4px; text-transform: uppercase;
}

.role-pill {
  font-size: 0.7rem; font-weight: 700; padding: 0.25rem 0.6rem;
  border-radius: 999px; text-transform: uppercase; letter-spacing: 0.05em;
}
.role-admin { background: #3D6B4F; color: #fff; }
.role-user { background: #EDE8E1; color: #4B4B4B; }

.btn {
  padding: 0.4rem 0.8rem; border-radius: 6px;
  font-size: 0.78rem; font-weight: 600;
  cursor: pointer; border: none;
  margin-left: 0.4rem; transition: all 0.2s;
}
.btn.ghost { background: #F7F4EF; color: #1C1C1C; }
.btn.ghost:hover:not(:disabled) { background: #EDE8E1; }
.btn.danger { background: #E53935; color: #fff; }
.btn.danger:hover:not(:disabled) { background: #B32820; }
.btn.danger-ghost { background: none; color: #E53935; }
.btn.danger-ghost:hover:not(:disabled) { background: #FCE8E7; }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }

.empty { text-align: center; color: #888; padding: 3rem !important; }

.error-box {
  background: #FCE8E7; color: #B32820; padding: 1.5rem;
  border-radius: 12px; text-align: center;
}
</style>
