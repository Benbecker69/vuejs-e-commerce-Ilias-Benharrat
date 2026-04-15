<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { fetchMyOrders, updateOrderStatus, ApiError, type Order } from '../../services/api'
import { useToast } from '../../composables/useToast'
import Skeleton from '../../components/Skeleton.vue'

const orders = ref<Order[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const filter = ref<'all' | Order['orderStatus']>('all')
const search = ref('')
const busyId = ref<string | null>(null)
const toast = useToast()

const STATUSES: Order['orderStatus'][] = ['received', 'processing', 'shipped', 'delivered', 'cancelled']
const LABELS: Record<Order['orderStatus'], string> = {
  received: 'Reçue', processing: 'Préparation', shipped: 'Expédiée',
  delivered: 'Livrée', cancelled: 'Annulée',
}

async function load() {
  loading.value = true
  error.value = null
  try {
    orders.value = await fetchMyOrders()
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Erreur inconnue'
    toast.error('Chargement impossible', error.value)
  } finally {
    loading.value = false
  }
}

const filtered = computed(() => {
  let list = orders.value
  if (filter.value !== 'all') list = list.filter((o) => o.orderStatus === filter.value)
  const q = search.value.trim().toLowerCase()
  if (q) {
    list = list.filter(
      (o) => o.customer.email.toLowerCase().includes(q)
        || o.customer.firstName.toLowerCase().includes(q)
        || o.customer.lastName.toLowerCase().includes(q)
        || o.id.toLowerCase().includes(q)
    )
  }
  return list
})

async function changeStatus(order: Order, status: Order['orderStatus']) {
  if (order.orderStatus === status) return
  busyId.value = order.id
  try {
    const res = await updateOrderStatus(order.id, status)
    Object.assign(order, res.data)
    toast.success('Statut mis à jour', `${LABELS[status]}`)
  } catch (e) {
    toast.error('Échec', e instanceof ApiError ? e.message : 'Erreur inconnue')
  } finally {
    busyId.value = null
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(load)
</script>

<template>
  <div class="page">
    <header class="head">
      <div>
        <p class="eyebrow">Commandes</p>
        <h1 class="title">Suivi des commandes</h1>
      </div>
      <input v-model="search" type="text" placeholder="Rechercher (client, ID)…" class="search" />
    </header>

    <div class="filters">
      <button
        :class="['filter', { active: filter === 'all' }]"
        @click="filter = 'all'"
      >Toutes ({{ orders.length }})</button>
      <button
        v-for="s in STATUSES" :key="s"
        :class="['filter', { active: filter === s }]"
        @click="filter = s"
      >
        {{ LABELS[s] }} ({{ orders.filter(o => o.orderStatus === s).length }})
      </button>
    </div>

    <div v-if="error && !orders.length" class="error-box">
      <p>{{ error }}</p>
      <button class="btn primary" @click="load">Réessayer</button>
    </div>

    <div v-else class="table-card">
      <table class="table">
        <thead>
          <tr>
            <th>Commande</th>
            <th>Client</th>
            <th>Articles</th>
            <th>Total</th>
            <th>Date</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody v-if="loading">
          <tr v-for="n in 5" :key="n">
            <td><Skeleton width="80px" /></td>
            <td><Skeleton width="150px" /></td>
            <td><Skeleton width="40px" /></td>
            <td><Skeleton width="60px" /></td>
            <td><Skeleton width="90px" /></td>
            <td><Skeleton width="130px" height="1.8rem" rounded="8px" /></td>
          </tr>
        </tbody>
        <tbody v-else-if="filtered.length">
          <tr v-for="o in filtered" :key="o.id" :class="{ busy: busyId === o.id }">
            <td class="mono">#{{ o.id.slice(-6).toUpperCase() }}</td>
            <td>
              <p class="name">{{ o.customer.firstName }} {{ o.customer.lastName }}</p>
              <p class="mail">{{ o.customer.email }}</p>
            </td>
            <td class="muted">{{ o.items.reduce((s, i) => s + i.quantity, 0) }}</td>
            <td><strong>€{{ o.totalAmount.toFixed(2) }}</strong></td>
            <td class="muted">{{ formatDate(o.createdAt) }}</td>
            <td>
              <select
                :value="o.orderStatus"
                @change="changeStatus(o, ($event.target as HTMLSelectElement).value as Order['orderStatus'])"
                :disabled="busyId === o.id"
                :class="['status-select', 'select-' + o.orderStatus]"
              >
                <option v-for="s in STATUSES" :key="s" :value="s">{{ LABELS[s] }}</option>
              </select>
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr><td colspan="6" class="empty">Aucune commande trouvée.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 1.25rem; }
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

.filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.filter {
  padding: 0.45rem 0.9rem; border: 1.5px solid #E0DDD8; border-radius: 999px;
  background: #fff; font-size: 0.78rem; font-weight: 600; color: #6B6B6B;
  cursor: pointer; transition: all 0.2s;
}
.filter:hover { border-color: #3D6B4F; color: #3D6B4F; }
.filter.active { background: #3D6B4F; color: #fff; border-color: #3D6B4F; }

.table-card { background: #fff; border: 1px solid #EBEBEB; border-radius: 12px; overflow: hidden; }
.table { width: 100%; border-collapse: collapse; }
.table th, .table td { padding: 0.85rem 1.1rem; text-align: left; font-size: 0.88rem; }
.table th {
  background: #FAFAF8; color: #6B6B6B; font-weight: 600;
  font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em;
  border-bottom: 1px solid #EBEBEB;
}
.table tbody tr { border-bottom: 1px solid #F5F5F5; }
.table tbody tr:last-child { border-bottom: none; }
.table tbody tr:hover { background: #FAFAF8; }
.table tbody tr.busy { opacity: 0.5; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #4B4B4B; font-size: 0.82rem; }
.muted { color: #6B6B6B; }
.name { margin: 0; font-weight: 600; color: #1C1C1C; }
.mail { margin: 0.1rem 0 0; font-size: 0.77rem; color: #888; }

.status-select {
  padding: 0.4rem 0.7rem;
  border: 1.5px solid transparent; border-radius: 8px;
  font-weight: 600; font-size: 0.78rem; cursor: pointer;
  outline: none; transition: all 0.2s;
  font-family: inherit;
}
.select-received { background: #EAF1F8; color: #2977C9; }
.select-processing { background: #FFF6DB; color: #8D6E00; }
.select-shipped { background: #E6F0FB; color: #1E5FA8; }
.select-delivered { background: #EAF4EC; color: #2A5E3C; }
.select-cancelled { background: #FCE8E7; color: #B32820; }
.status-select:disabled { opacity: 0.6; cursor: wait; }

.empty { text-align: center; color: #888; padding: 3rem !important; }

.btn {
  padding: 0.55rem 1.25rem; border-radius: 8px;
  border: none; cursor: pointer; font-weight: 600;
}
.btn.primary { background: #3D6B4F; color: #fff; }

.error-box {
  background: #FCE8E7; color: #B32820; padding: 1.5rem;
  border-radius: 12px; text-align: center;
}
</style>
