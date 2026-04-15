<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCart } from '../composables/useCart'
import { createOrder, ApiError } from '../services/api'
import { useToast } from '../composables/useToast'

const toast = useToast()

const { items, totalPrice, clearCart } = useCart()

const shipping = computed(() => totalPrice.value >= 40 ? 0 : 4.90)
const grandTotal = computed(() => totalPrice.value + shipping.value)

const orderPlaced = ref(false)
const submitting = ref(false)
const submitError = ref<string | null>(null)
const orderReference = ref<string | null>(null)
const errors = ref<Record<string, string>>({})

const form = ref({
  firstName: '',
  lastName: '',
  email: '',
  address: '',
  city: '',
  zip: '',
  country: '',
  cardNumber: '',
  cardName: '',
  cardExpiry: '',
  cardCvc: '',
})

function validate() {
  const e: Record<string, string> = {}
  if (!form.value.firstName.trim()) e.firstName = 'Required'
  if (!form.value.lastName.trim()) e.lastName = 'Required'
  if (!form.value.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    e.email = 'Valid email required'
  }
  if (!form.value.address.trim()) e.address = 'Required'
  if (!form.value.city.trim()) e.city = 'Required'
  if (!form.value.zip.trim()) e.zip = 'Required'
  if (!form.value.country.trim()) e.country = 'Required'
  if (!form.value.cardNumber.replace(/\s/g, '') || form.value.cardNumber.replace(/\s/g, '').length < 16) {
    e.cardNumber = 'Valid card number required'
  }
  if (!form.value.cardName.trim()) e.cardName = 'Required'
  if (!form.value.cardExpiry || !/^\d{2}\/\d{2}$/.test(form.value.cardExpiry)) {
    e.cardExpiry = 'Format: MM/YY'
  }
  if (!form.value.cardCvc || form.value.cardCvc.length < 3) {
    e.cardCvc = 'Required'
  }
  errors.value = e
  return Object.keys(e).length === 0
}

function formatCardNumber(e: Event) {
  const input = e.target as HTMLInputElement
  let val = input.value.replace(/\D/g, '').slice(0, 16)
  form.value.cardNumber = val.replace(/(.{4})/g, '$1 ').trim()
}

function formatExpiry(e: Event) {
  const input = e.target as HTMLInputElement
  let val = input.value.replace(/\D/g, '').slice(0, 4)
  if (val.length >= 3) val = val.slice(0, 2) + '/' + val.slice(2)
  form.value.cardExpiry = val
}

async function submitOrder() {
  if (items.length === 0) return
  if (!validate()) return
  submitting.value = true
  submitError.value = null
  try {
    const res = await createOrder({
      items: items.map((i) => ({ product: i.product.id, quantity: i.quantity })),
      customer: {
        firstName: form.value.firstName,
        lastName: form.value.lastName,
        email: form.value.email,
        address: form.value.address,
        city: form.value.city,
        postalCode: form.value.zip,
        country: form.value.country,
      },
    })
    orderReference.value = res.payment?.reference || null
    clearCart()
    orderPlaced.value = true
    toast.success('Commande confirmée', 'Votre paiement a bien été pris en compte.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (e) {
    if (e instanceof ApiError) {
      submitError.value = e.message
      if (e.fields) {
        const mapped: Record<string, string> = {}
        for (const [k, v] of Object.entries(e.fields)) {
          const short = k.replace(/^customer\./, '').replace('postalCode', 'zip')
          mapped[short] = v
        }
        errors.value = { ...errors.value, ...mapped }
      }
      toast.error('Commande refusée', e.message)
    } else {
      submitError.value = (e as Error).message
      toast.error('Erreur réseau', submitError.value)
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="checkout-page">
    <div v-if="orderPlaced" class="confirmation">
      <div class="confirmation-inner">
        <div class="confirm-icon">✓</div>
        <h1 class="confirm-title">Order Confirmed!</h1>
        <p class="confirm-sub">Paiement simulé validé par le backend.</p>
        <p v-if="orderReference" class="confirm-sub">Référence: <strong>{{ orderReference }}</strong></p>
        <p class="confirm-sub">Your Grove goodies are on their way.</p>
        <RouterLink to="/products" class="btn btn-primary">Continue Shopping</RouterLink>
      </div>
    </div>

    <template v-else>
      <div class="page-header">
        <div class="page-header-inner">
          <RouterLink to="/cart" class="back-link">← Back to Cart</RouterLink>
          <h1 class="page-title">Checkout</h1>
        </div>
      </div>

      <div v-if="items.length === 0" class="empty-checkout">
        <p>Your cart is empty.</p>
        <RouterLink to="/products" class="btn btn-primary">Browse Products</RouterLink>
      </div>

      <div v-else class="checkout-content">
        <form class="checkout-layout" @submit.prevent="submitOrder">
          <div class="checkout-main">
            <section class="form-section">
              <h2 class="section-heading">Contact Information</h2>
              <div class="form-row">
                <div class="form-group" :class="{ error: errors.firstName }">
                  <label for="firstName">First Name</label>
                  <input id="firstName" v-model="form.firstName" type="text" placeholder="Jane" autocomplete="given-name" />
                  <span v-if="errors.firstName" class="error-msg">{{ errors.firstName }}</span>
                </div>
                <div class="form-group" :class="{ error: errors.lastName }">
                  <label for="lastName">Last Name</label>
                  <input id="lastName" v-model="form.lastName" type="text" placeholder="Doe" autocomplete="family-name" />
                  <span v-if="errors.lastName" class="error-msg">{{ errors.lastName }}</span>
                </div>
              </div>
              <div class="form-group" :class="{ error: errors.email }">
                <label for="email">Email Address</label>
                <input id="email" v-model="form.email" type="email" placeholder="jane@example.com" autocomplete="email" inputmode="email" />
                <span v-if="errors.email" class="error-msg">{{ errors.email }}</span>
              </div>
            </section>

            <section class="form-section">
              <h2 class="section-heading">Shipping Address</h2>
              <div class="form-group" :class="{ error: errors.address }">
                <label for="address">Street Address</label>
                <input id="address" v-model="form.address" type="text" placeholder="123 Maple Street" autocomplete="street-address" />
                <span v-if="errors.address" class="error-msg">{{ errors.address }}</span>
              </div>
              <div class="form-row">
                <div class="form-group" :class="{ error: errors.city }">
                  <label for="city">City</label>
                  <input id="city" v-model="form.city" type="text" placeholder="Paris" autocomplete="address-level2" />
                  <span v-if="errors.city" class="error-msg">{{ errors.city }}</span>
                </div>
                <div class="form-group" :class="{ error: errors.zip }">
                  <label for="zip">ZIP / Postal Code</label>
                  <input id="zip" v-model="form.zip" type="text" placeholder="75001" autocomplete="postal-code" inputmode="numeric" />
                  <span v-if="errors.zip" class="error-msg">{{ errors.zip }}</span>
                </div>
              </div>
              <div class="form-group" :class="{ error: errors.country }">
                <label for="country">Country</label>
                <select id="country" v-model="form.country" autocomplete="country">
                  <option value="">Select a country</option>
                  <option value="FR">France</option>
                  <option value="DE">Germany</option>
                  <option value="IT">Italy</option>
                  <option value="ES">Spain</option>
                  <option value="NL">Netherlands</option>
                  <option value="BE">Belgium</option>
                  <option value="CH">Switzerland</option>
                  <option value="GB">United Kingdom</option>
                  <option value="US">United States</option>
                </select>
                <span v-if="errors.country" class="error-msg">{{ errors.country }}</span>
              </div>
            </section>

            <section class="form-section">
              <h2 class="section-heading">Payment Details</h2>
              <div class="card-notice">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
                Demo only — no real payment is processed
              </div>
              <div class="form-group" :class="{ error: errors.cardNumber }">
                <label for="cardNumber">Card Number</label>
                <input
                  id="cardNumber"
                  :value="form.cardNumber"
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  maxlength="19"
                  autocomplete="cc-number"
                  inputmode="numeric"
                  @input="formatCardNumber"
                />
                <span v-if="errors.cardNumber" class="error-msg">{{ errors.cardNumber }}</span>
              </div>
              <div class="form-group" :class="{ error: errors.cardName }">
                <label for="cardName">Cardholder Name</label>
                <input id="cardName" v-model="form.cardName" type="text" placeholder="Jane Doe" autocomplete="cc-name" />
                <span v-if="errors.cardName" class="error-msg">{{ errors.cardName }}</span>
              </div>
              <div class="form-row">
                <div class="form-group" :class="{ error: errors.cardExpiry }">
                  <label for="cardExpiry">Expiry Date</label>
                  <input
                    id="cardExpiry"
                    :value="form.cardExpiry"
                    type="text"
                    placeholder="MM/YY"
                    maxlength="5"
                    autocomplete="cc-exp"
                    inputmode="numeric"
                    @input="formatExpiry"
                  />
                  <span v-if="errors.cardExpiry" class="error-msg">{{ errors.cardExpiry }}</span>
                </div>
                <div class="form-group" :class="{ error: errors.cardCvc }">
                  <label for="cardCvc">CVC</label>
                  <input id="cardCvc" v-model="form.cardCvc" type="text" placeholder="123" maxlength="4" autocomplete="cc-csc" inputmode="numeric" />
                  <span v-if="errors.cardCvc" class="error-msg">{{ errors.cardCvc }}</span>
                </div>
              </div>
            </section>
          </div>

          <aside class="checkout-summary">
            <h2 class="summary-title">Order Summary</h2>

            <div class="summary-items">
              <div v-for="item in items" :key="item.product.id" class="summary-item">
                <div class="summary-item-img-wrap">
                  <img :src="item.product.image" :alt="item.product.name" class="summary-item-img" />
                  <span class="summary-item-qty">{{ item.quantity }}</span>
                </div>
                <div class="summary-item-info">
                  <p class="summary-item-name">{{ item.product.name }}</p>
                </div>
                <p class="summary-item-price">€{{ (item.product.price * item.quantity).toFixed(2) }}</p>
              </div>
            </div>

            <div class="summary-lines">
              <div class="summary-line">
                <span>Subtotal</span>
                <span>€{{ totalPrice.toFixed(2) }}</span>
              </div>
              <div class="summary-line">
                <span>Shipping</span>
                <span v-if="shipping === 0" class="free-label">Free</span>
                <span v-else>€{{ shipping.toFixed(2) }}</span>
              </div>
              <div class="summary-line total">
                <span>Total</span>
                <span>€{{ grandTotal.toFixed(2) }}</span>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-full" :disabled="submitting">
              <span v-if="submitting">Processing…</span>
              <span v-else>Place Order · €{{ grandTotal.toFixed(2) }}</span>
            </button>
            <p v-if="submitError" class="error-msg" style="margin-top:0.5rem">{{ submitError }}</p>
            <p class="secure-note">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
              Secure checkout — SSL encrypted
            </p>
          </aside>
        </form>
      </div>
    </template>
  </div>
</template>

<style scoped>
.checkout-page {
  padding-top: 68px;
  min-height: 100vh;
}

.page-header {
  background: #F0EDE8;
  padding: 2rem 2rem 2.5rem;
}

.page-header-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.back-link {
  display: inline-block;
  font-size: 0.82rem;
  color: #6B6B6B;
  text-decoration: none;
  margin-bottom: 0.75rem;
  transition: color 0.2s;
}

.back-link:hover {
  color: #3D6B4F;
}

.page-title {
  font-family: 'Playfair Display', serif;
  font-size: clamp(2rem, 4vw, 2.8rem);
  font-weight: 700;
  color: #1C1C1C;
  margin: 0;
}

.checkout-content {
  padding: 2.5rem 2rem 5rem;
}

.checkout-layout {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 2.5rem;
  align-items: start;
}

.checkout-main {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.form-section {
  background: #fff;
  border: 1px solid #EBEBEB;
  border-radius: 12px;
  padding: 1.75rem;
}

.section-heading {
  font-family: 'Playfair Display', serif;
  font-size: 1.1rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0 0 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1rem;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-group label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #4B4B4B;
  letter-spacing: 0.03em;
}

.form-group input,
.form-group select {
  padding: 0.75rem 1rem;
  border: 1.5px solid #E0E0E0;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #1C1C1C;
  background: #fff;
  outline: none;
  transition: border-color 0.2s;
  font-family: inherit;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #3D6B4F;
}

.form-group.error input,
.form-group.error select {
  border-color: #E53935;
}

.error-msg {
  font-size: 0.75rem;
  color: #E53935;
}

.card-notice {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #FFF8E1;
  color: #8D6E00;
  font-size: 0.8rem;
  font-weight: 500;
  padding: 0.6rem 0.85rem;
  border-radius: 8px;
  margin-bottom: 1.25rem;
}

/* SUMMARY */
.checkout-summary {
  background: #fff;
  border: 1px solid #EBEBEB;
  border-radius: 12px;
  padding: 1.75rem;
  position: sticky;
  top: 88px;
}

.summary-title {
  font-family: 'Playfair Display', serif;
  font-size: 1.15rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0 0 1.5rem;
}

.summary-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid #F0F0F0;
  margin-bottom: 1.25rem;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.summary-item-img-wrap {
  position: relative;
  width: 52px;
  height: 52px;
  flex-shrink: 0;
}

.summary-item-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
}

.summary-item-qty {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #1C1C1C;
  color: #fff;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 0.65rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.summary-item-info {
  flex: 1;
  min-width: 0;
}

.summary-item-name {
  font-size: 0.85rem;
  font-weight: 600;
  color: #1C1C1C;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.summary-item-price {
  font-size: 0.88rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0;
  white-space: nowrap;
}

.summary-lines {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  margin-bottom: 1.5rem;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  font-size: 0.88rem;
  color: #4B4B4B;
}

.summary-line.total {
  font-size: 1rem;
  font-weight: 700;
  color: #1C1C1C;
  padding-top: 0.7rem;
  border-top: 1px solid #EBEBEB;
}

.free-label {
  color: #3D6B4F;
  font-weight: 600;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.85rem 2rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;
  border: 1.5px solid transparent;
}

.btn-primary {
  background: #3D6B4F;
  color: #fff;
  border-color: #3D6B4F;
}

.btn-primary:hover {
  background: #2d5239;
}

.btn-full {
  width: 100%;
}

.secure-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  font-size: 0.75rem;
  color: #888;
  margin: 0.85rem 0 0;
}

/* CONFIRMATION */
.confirmation {
  min-height: calc(100vh - 68px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
}

.confirmation-inner {
  text-align: center;
  max-width: 480px;
}

.confirm-icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #3D6B4F;
  color: #fff;
  font-size: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
}

.confirm-title {
  font-family: 'Playfair Display', serif;
  font-size: 2.2rem;
  font-weight: 700;
  color: #1C1C1C;
  margin: 0 0 1rem;
}

.confirm-sub {
  color: #6B6B6B;
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0 0 0.5rem;
}

.empty-checkout {
  text-align: center;
  padding: 5rem 2rem;
}

.empty-checkout p {
  color: #6B6B6B;
  margin: 0 0 1.5rem;
}

@media (max-width: 960px) {
  .checkout-layout {
    grid-template-columns: 1fr;
  }

  .checkout-summary {
    position: static;
  }
}

@media (max-width: 640px) {
  .checkout-content {
    padding: 1.5rem 1rem 3rem;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .confirm-title {
    font-size: 1.8rem;
  }
}
</style>
