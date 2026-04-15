<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { fetchAdminStats, ApiError, type AdminStats } from '../../services/api'
import { useToast } from '../../composables/useToast'
import Skeleton from '../../components/Skeleton.vue'

const stats = ref<AdminStats | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const toast = useToast()

async function load() {
  loading.value = true
  error.value = null
  try {
    stats.value = await fetchAdminStats()
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Erreur inconnue'
    toast.error('Impossible de charger les statistiques', error.value)
  } finally {
    loading.value = false
  }
}

onMounted(load)

const maxRevenue = computed(() => {
  if (!stats.value) return 1
  return Math.max(1, ...stats.value.revenueByDay.map((d) => d.revenue))
})

function fmtMoney(n: number) {
  return '€' + n.toFixed(2)
}
function fmtDay(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit' })
}
function statusLabel(s: string) {
  return ({ received: 'Reçues', processing: 'Préparation', shipped: 'Expédiées', delivered: 'Livrées', cancelled: 'Annulées' } as Record<string, string>)[s] || s
}
</script>

<template>
  <div class="dash">
    <header class="dash-head">
      <div>
        <p class="eyebrow">Tableau de bord</p>
        <h1 class="title">Vue d'ensemble</h1>
      </div>
      <button class="refresh" @click="load" :disabled="loading">
        <span v-if="loading">Actualisation…</span>
        <span v-else>↻ Actualiser</span>
      </button>
    </header>

    <div v-if="error && !stats" class="error-box">
      <p>{{ error }}</p>
      <button class="btn" @click="load">Réessayer</button>
    </div>

    <div v-else class="kpis">
      <div class="kpi">
        <p class="kpi-label">Chiffre d'affaires</p>
        <p v-if="loading" class="kpi-skel"><Skeleton width="120px" height="1.8rem" /></p>
        <p v-else class="kpi-value">{{ fmtMoney(stats!.totalRevenue) }}</p>
      </div>
      <div class="kpi">
        <p class="kpi-label">Commandes</p>
        <p v-if="loading" class="kpi-skel"><Skeleton width="60px" height="1.8rem" /></p>
        <p v-else class="kpi-value">{{ stats!.ordersCount }}</p>
      </div>
      <div class="kpi">
        <p class="kpi-label">Panier moyen</p>
        <p v-if="loading" class="kpi-skel"><Skeleton width="90px" height="1.8rem" /></p>
        <p v-else class="kpi-value">{{ fmtMoney(stats!.averageBasket) }}</p>
      </div>
      <div class="kpi">
        <p class="kpi-label">Utilisateurs</p>
        <p v-if="loading" class="kpi-skel"><Skeleton width="50px" height="1.8rem" /></p>
        <p v-else class="kpi-value">{{ stats!.usersCount }}</p>
      </div>
      <div class="kpi">
        <p class="kpi-label">Produits</p>
        <p v-if="loading" class="kpi-skel"><Skeleton width="50px" height="1.8rem" /></p>
        <p v-else class="kpi-value">{{ stats!.productsCount }}</p>
      </div>
    </div>

    <div class="grid">
      <section class="card chart-card">
        <div class="card-head">
          <h2>Revenus des 7 derniers jours</h2>
        </div>
        <div v-if="loading" class="chart">
          <div v-for="n in 7" :key="n" class="bar-skel">
            <Skeleton block height="60%" rounded="4px 4px 0 0" />
          </div>
        </div>
        <div v-else-if="stats" class="chart">
          <div v-for="d in stats.revenueByDay" :key="d.date" class="bar-col">
            <div class="bar-wrap">
              <div
                class="bar"
                :style="{ height: Math.max(4, (d.revenue / maxRevenue) * 100) + '%' }"
                :title="fmtMoney(d.revenue)"
              />
            </div>
            <p class="bar-label">{{ fmtDay(d.date) }}</p>
            <p class="bar-val">{{ fmtMoney(d.revenue) }}</p>
          </div>
        </div>
      </section>

      <section class="card status-card">
        <div class="card-head">
          <h2>Statuts commandes</h2>
        </div>
        <div v-if="loading" class="status-list">
          <div v-for="n in 4" :key="n" class="status-row">
            <Skeleton width="80px" height="0.8rem" />
            <Skeleton width="30px" height="0.8rem" />
          </div>
        </div>
        <div v-else-if="stats" class="status-list">
          <div
            v-for="key in ['received', 'processing', 'shipped', 'delivered', 'cancelled']"
            :key="key" class="status-row"
          >
            <span :class="['dot', 'dot-' + key]"></span>
            <span class="s-label">{{ statusLabel(key) }}</span>
            <span class="s-count">{{ stats.statusDistribution[key] || 0 }}</span>
          </div>
        </div>
      </section>

      <section class="card top-card">
        <div class="card-head">
          <h2>Top produits</h2>
        </div>
        <div v-if="loading" class="top-list">
          <div v-for="n in 3" :key="n" class="top-row">
            <Skeleton width="60%" height="0.9rem" />
            <Skeleton width="60px" height="0.85rem" />
          </div>
        </div>
        <div v-else-if="stats && stats.topProducts.length" class="top-list">
          <div v-for="(p, i) in stats.topProducts" :key="i" class="top-row">
            <span class="rank">#{{ i + 1 }}</span>
            <span class="p-name">{{ p.title }}</span>
            <span class="p-qty">{{ p.quantity }} vendus</span>
            <strong class="p-rev">{{ fmtMoney(p.revenue) }}</strong>
          </div>
        </div>
        <p v-else class="muted">Pas encore de ventes.</p>
      </section>

      <section class="card recent-card">
        <div class="card-head">
          <h2>Commandes récentes</h2>
        </div>
        <div v-if="loading" class="top-list">
          <div v-for="n in 4" :key="n" class="top-row">
            <Skeleton width="80px" height="0.85rem" />
            <Skeleton width="100px" height="0.85rem" />
            <Skeleton width="60px" height="0.85rem" />
          </div>
        </div>
        <div v-else-if="stats && stats.recentOrders.length" class="top-list">
          <div v-for="o in stats.recentOrders" :key="o.id" class="top-row">
            <span class="rank">#{{ o.id.slice(-6).toUpperCase() }}</span>
            <span class="p-name">{{ o.customer.firstName }} {{ o.customer.lastName }}</span>
            <span :class="['mini-badge', 'status-' + o.orderStatus]">{{ statusLabel(o.orderStatus) }}</span>
            <strong class="p-rev">{{ fmtMoney(o.totalAmount) }}</strong>
          </div>
        </div>
        <p v-else class="muted">Aucune commande récente.</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.dash { display: flex; flex-direction: column; gap: 1.5rem; }
.dash-head {
  display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 1rem;
}
.eyebrow {
  font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em;
  text-transform: uppercase; color: #3D6B4F; margin: 0 0 0.4rem;
}
.title { font-family: 'Playfair Display', serif; font-size: 2rem; color: #1C1C1C; margin: 0; }
.refresh {
  background: #fff; border: 1px solid #E0DDD8; border-radius: 8px;
  padding: 0.55rem 1rem; font-size: 0.82rem; cursor: pointer;
  color: #1C1C1C; font-weight: 600;
}
.refresh:hover:not(:disabled) { background: #EDE8E1; }
.refresh:disabled { opacity: 0.6; cursor: wait; }

.kpis {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}
.kpi {
  background: #fff; border: 1px solid #EBEBEB; border-radius: 12px;
  padding: 1.25rem;
}
.kpi-label {
  font-size: 0.75rem; color: #888; margin: 0 0 0.5rem;
  letter-spacing: 0.05em; text-transform: uppercase; font-weight: 600;
}
.kpi-value {
  font-family: 'Playfair Display', serif;
  font-size: 1.7rem; font-weight: 700; color: #1C1C1C; margin: 0;
}
.kpi-skel { margin: 0; }

.grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.25rem;
}
.grid > :nth-child(3), .grid > :nth-child(4) { grid-column: span 1; }
@media (max-width: 960px) { .grid { grid-template-columns: 1fr; } }

.card {
  background: #fff; border: 1px solid #EBEBEB; border-radius: 12px;
  padding: 1.5rem;
}
.card-head { margin-bottom: 1rem; }
.card-head h2 {
  font-size: 0.95rem; font-weight: 700; color: #1C1C1C; margin: 0;
  letter-spacing: 0.02em;
}
.chart-card { grid-row: span 2; }
.chart {
  display: grid; grid-template-columns: repeat(7, 1fr);
  gap: 0.5rem; height: 240px; align-items: end;
}
.bar-col { display: flex; flex-direction: column; align-items: center; gap: 0.35rem; }
.bar-wrap { width: 100%; height: 180px; display: flex; align-items: end; }
.bar {
  width: 100%;
  background: linear-gradient(180deg, #3D6B4F, #7EAF8A);
  border-radius: 6px 6px 0 0;
  min-height: 4px;
  transition: height 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.bar-skel { height: 180px; display: flex; align-items: end; }
.bar-label { font-size: 0.7rem; color: #888; margin: 0; text-transform: capitalize; }
.bar-val { font-size: 0.7rem; color: #1C1C1C; font-weight: 600; margin: 0; }

.status-list { display: flex; flex-direction: column; gap: 0.75rem; }
.status-row {
  display: flex; align-items: center; gap: 0.6rem;
  padding: 0.5rem 0; font-size: 0.88rem;
}
.s-label { flex: 1; color: #4B4B4B; }
.s-count { font-weight: 700; color: #1C1C1C; }
.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.dot-received { background: #2977C9; }
.dot-processing { background: #E6A419; }
.dot-shipped { background: #1E5FA8; }
.dot-delivered { background: #3D6B4F; }
.dot-cancelled { background: #E53935; }

.top-list { display: flex; flex-direction: column; }
.top-row {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.7rem 0; border-bottom: 1px solid #F5F5F5;
  font-size: 0.88rem;
}
.top-row:last-child { border-bottom: none; }
.rank {
  font-family: 'Playfair Display', serif;
  color: #3D6B4F; font-weight: 700; min-width: 28px;
}
.p-name { flex: 1; color: #1C1C1C; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.p-qty { color: #6B6B6B; font-size: 0.78rem; }
.p-rev { color: #1C1C1C; }
.muted { color: #888; font-size: 0.85rem; margin: 0; }

.mini-badge {
  font-size: 0.65rem; font-weight: 700;
  padding: 0.2rem 0.55rem; border-radius: 999px;
  text-transform: uppercase; letter-spacing: 0.05em;
}
.status-received { background: #EAF1F8; color: #2977C9; }
.status-processing { background: #FFF6DB; color: #8D6E00; }
.status-shipped { background: #E6F0FB; color: #1E5FA8; }
.status-delivered { background: #EAF4EC; color: #2A5E3C; }
.status-cancelled { background: #FCE8E7; color: #B32820; }

.error-box {
  background: #FCE8E7; color: #B32820; padding: 1.5rem;
  border-radius: 12px; text-align: center;
}
.error-box .btn {
  margin-top: 0.75rem;
  background: #B32820; color: #fff;
  padding: 0.5rem 1.25rem; border: none; border-radius: 8px;
  font-weight: 600; cursor: pointer;
}
</style>
