<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { fetchMyOrders, ApiError, type Order } from '../services/api'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'
import Skeleton from '../components/Skeleton.vue'

const router = useRouter()
const { state, signOut } = useAuth()
const toast = useToast()

const orders = ref<Order[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function statusLabel(s: Order['orderStatus']) {
  return ({ received: 'Reçue', processing: 'Préparation', shipped: 'Expédiée', delivered: 'Livrée', cancelled: 'Annulée' } as const)[s]
}

async function load() {
  loading.value = true
  error.value = null
  try {
    orders.value = await fetchMyOrders()
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Erreur inconnue'
  } finally {
    loading.value = false
  }
}

function handleLogout() {
  signOut()
  toast.info('Déconnecté', 'À bientôt !')
  router.push('/')
}

onMounted(load)
</script>

<template>
  <div class="account-page">
    <div class="page-header">
      <div class="inner">
        <p class="eyebrow">Mon espace</p>
        <h1 class="title">Bonjour {{ state.user?.firstName }} 👋</h1>
        <p class="sub">{{ state.user?.email }}</p>
      </div>
    </div>

    <div class="content">
      <div class="layout">
        <aside class="side">
          <div class="card user-card">
            <div class="avatar">{{ state.user?.firstName?.[0] }}{{ state.user?.lastName?.[0] }}</div>
            <p class="name">{{ state.user?.firstName }} {{ state.user?.lastName }}</p>
            <p class="role">{{ state.user?.role === 'admin' ? 'Administrateur' : 'Client' }}</p>
            <RouterLink v-if="state.user?.role === 'admin'" to="/admin" class="btn ghost">Ouvrir l'admin</RouterLink>
            <button class="btn ghost danger" @click="handleLogout">Se déconnecter</button>
          </div>

          <div class="card stat-card">
            <p class="stat-label">Commandes</p>
            <p class="stat-value">{{ orders.length }}</p>
          </div>
        </aside>

        <section class="main">
          <h2 class="section-title">Mes commandes</h2>

          <div v-if="loading" class="orders-list">
            <div v-for="n in 3" :key="n" class="order-skel">
              <Skeleton width="80px" height="0.8rem" />
              <Skeleton width="140px" height="1rem" />
              <Skeleton width="60px" height="0.9rem" />
              <Skeleton width="90px" height="1.6rem" rounded="999px" />
            </div>
          </div>

          <div v-else-if="error" class="error-box">
            <p>{{ error }}</p>
            <button class="btn primary" @click="load">Réessayer</button>
          </div>

          <div v-else-if="orders.length === 0" class="empty">
            <p class="emoji">📦</p>
            <h3>Aucune commande pour l'instant</h3>
            <p>Vos futures commandes apparaîtront ici.</p>
            <RouterLink to="/products" class="btn primary">Découvrir la boutique</RouterLink>
          </div>

          <div v-else class="orders-list">
            <article v-for="order in orders" :key="order.id" class="order-card">
              <header class="order-head">
                <div>
                  <p class="order-ref">Commande #{{ order.id.slice(-6).toUpperCase() }}</p>
                  <p class="order-date">{{ formatDate(order.createdAt) }}</p>
                </div>
                <span :class="['badge', `status-${order.orderStatus}`]">
                  {{ statusLabel(order.orderStatus) }}
                </span>
              </header>
              <div class="order-items">
                <p v-for="item in order.items" :key="item.product" class="order-item">
                  <span class="qty">{{ item.quantity }}×</span>
                  <span>{{ item.title }}</span>
                  <span class="price">€{{ (item.unitPrice * item.quantity).toFixed(2) }}</span>
                </p>
              </div>
              <footer class="order-foot">
                <span class="pay-status" :class="'pay-' + order.paymentStatus">
                  Paiement {{ order.paymentStatus === 'paid' ? 'validé' : order.paymentStatus }}
                </span>
                <strong class="total">Total : €{{ order.totalAmount.toFixed(2) }}</strong>
              </footer>
            </article>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.account-page { padding-top: 68px; min-height: 100vh; }
.page-header {
  background: #F0EDE8;
  padding: 3rem 2rem 2.5rem;
}
.inner { max-width: 1200px; margin: 0 auto; }
.eyebrow {
  font-size: 0.75rem; font-weight: 700; letter-spacing: 0.12em;
  text-transform: uppercase; color: #3D6B4F; margin: 0 0 0.5rem;
}
.title {
  font-family: 'Playfair Display', serif;
  font-size: clamp(1.8rem, 3vw, 2.4rem);
  color: #1C1C1C; margin: 0 0 0.3rem;
}
.sub { color: #6B6B6B; margin: 0; font-size: 0.92rem; }
.content { padding: 2.5rem 2rem 5rem; }
.layout {
  max-width: 1200px; margin: 0 auto;
  display: grid; grid-template-columns: 280px 1fr; gap: 2rem; align-items: start;
}

.card {
  background: #fff; border: 1px solid #EBEBEB; border-radius: 12px;
  padding: 1.5rem;
}
.user-card { text-align: center; }
.avatar {
  width: 64px; height: 64px; border-radius: 50%;
  background: #3D6B4F; color: #fff;
  font-weight: 700; font-size: 1.2rem;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 0.85rem;
}
.name { font-weight: 600; color: #1C1C1C; margin: 0; }
.role {
  margin: 0.15rem 0 1rem;
  font-size: 0.75rem; color: #6B6B6B;
  text-transform: uppercase; letter-spacing: 0.08em;
}
.stat-card { margin-top: 1rem; }
.stat-label { font-size: 0.78rem; color: #6B6B6B; margin: 0 0 0.25rem; }
.stat-value {
  font-family: 'Playfair Display', serif;
  font-size: 2rem; font-weight: 700; color: #1C1C1C; margin: 0;
}

.btn {
  display: block; width: 100%;
  padding: 0.65rem 1rem; border-radius: 8px;
  font-size: 0.82rem; font-weight: 600;
  cursor: pointer; border: none; text-decoration: none;
  text-align: center; margin-top: 0.5rem;
  transition: all 0.2s;
}
.btn.primary { background: #3D6B4F; color: #fff; }
.btn.primary:hover { background: #2d5239; }
.btn.ghost { background: #F7F4EF; color: #1C1C1C; }
.btn.ghost:hover { background: #EDE8E1; }
.btn.ghost.danger { color: #E53935; }

.section-title {
  font-family: 'Playfair Display', serif;
  font-size: 1.4rem; color: #1C1C1C; margin: 0 0 1.25rem;
}

.orders-list { display: flex; flex-direction: column; gap: 1rem; }
.order-skel {
  background: #fff; border: 1px solid #EBEBEB; border-radius: 12px;
  padding: 1.25rem; display: flex; align-items: center; gap: 1rem;
}
.order-card {
  background: #fff; border: 1px solid #EBEBEB; border-radius: 12px; overflow: hidden;
}
.order-head {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1rem 1.25rem; border-bottom: 1px solid #F0F0F0;
}
.order-ref { font-weight: 600; color: #1C1C1C; font-size: 0.9rem; margin: 0; }
.order-date { font-size: 0.78rem; color: #888; margin: 0.15rem 0 0; }
.badge {
  font-size: 0.72rem; font-weight: 700; padding: 0.3rem 0.7rem;
  border-radius: 999px; text-transform: uppercase; letter-spacing: 0.05em;
}
.status-received { background: #EAF1F8; color: #2977C9; }
.status-processing { background: #FFF6DB; color: #8D6E00; }
.status-shipped { background: #E6F0FB; color: #1E5FA8; }
.status-delivered { background: #EAF4EC; color: #2A5E3C; }
.status-cancelled { background: #FCE8E7; color: #B32820; }

.order-items {
  padding: 1rem 1.25rem; display: flex; flex-direction: column; gap: 0.5rem;
}
.order-item {
  display: flex; justify-content: space-between; gap: 0.75rem;
  font-size: 0.88rem; color: #4B4B4B; margin: 0;
}
.order-item .qty { font-weight: 700; color: #3D6B4F; min-width: 28px; }
.order-item span:nth-child(2) { flex: 1; }
.order-item .price { font-weight: 600; color: #1C1C1C; }

.order-foot {
  padding: 0.85rem 1.25rem;
  display: flex; justify-content: space-between; align-items: center;
  background: #FAFAF8; border-top: 1px solid #F0F0F0;
}
.pay-status { font-size: 0.78rem; font-weight: 600; }
.pay-paid { color: #2A5E3C; }
.pay-pending { color: #8D6E00; }
.pay-failed { color: #B32820; }
.total { font-size: 0.95rem; color: #1C1C1C; }

.empty { text-align: center; padding: 3rem 1rem; }
.empty .emoji { font-size: 2.5rem; margin: 0 0 1rem; }
.empty h3 {
  font-family: 'Playfair Display', serif; font-size: 1.3rem;
  color: #1C1C1C; margin: 0 0 0.35rem;
}
.empty p { color: #6B6B6B; margin: 0 0 1.25rem; }
.empty .btn { display: inline-block; width: auto; padding: 0.75rem 1.75rem; }

.error-box {
  background: #FCE8E7; color: #B32820; padding: 1.25rem;
  border-radius: 12px; text-align: center;
}
.error-box p { margin: 0 0 0.85rem; font-weight: 500; }
.error-box .btn { display: inline-block; width: auto; padding: 0.55rem 1.25rem; }

@media (max-width: 820px) {
  .layout { grid-template-columns: 1fr; }
}
</style>
