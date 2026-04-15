<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'
import { ApiError } from '../services/api'

const router = useRouter()
const route = useRoute()
const { signIn, signUp } = useAuth()
const toast = useToast()

const mode = ref<'login' | 'register'>(
  (route.query.mode as string) === 'register' ? 'register' : 'login'
)
const submitting = ref(false)
const fieldErrors = ref<Record<string, string>>({})

const loginForm = reactive({ email: '', password: '' })
const registerForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirm: '',
})

function switchMode(next: 'login' | 'register') {
  mode.value = next
  fieldErrors.value = {}
}

function validateLogin(): boolean {
  const e: Record<string, string> = {}
  if (!loginForm.email.trim()) e.email = 'Email requis'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.email)) e.email = 'Email invalide'
  if (!loginForm.password) e.password = 'Mot de passe requis'
  fieldErrors.value = e
  return Object.keys(e).length === 0
}

function validateRegister(): boolean {
  const e: Record<string, string> = {}
  if (!registerForm.firstName.trim()) e.firstName = 'Prénom requis'
  if (!registerForm.lastName.trim()) e.lastName = 'Nom requis'
  if (!registerForm.email.trim()) e.email = 'Email requis'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.email)) e.email = 'Email invalide'
  if (!registerForm.password || registerForm.password.length < 6)
    e.password = 'Minimum 6 caractères'
  if (registerForm.password !== registerForm.confirm)
    e.confirm = 'Les mots de passe ne correspondent pas'
  fieldErrors.value = e
  return Object.keys(e).length === 0
}

async function handleLogin() {
  if (!validateLogin()) return
  submitting.value = true
  try {
    const user = await signIn(loginForm.email, loginForm.password)
    toast.success('Bienvenue !', `Connecté en tant que ${user.firstName}`)
    const redirect = (route.query.redirect as string) || (user.role === 'admin' ? '/admin' : '/account')
    router.push(redirect)
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.fields) fieldErrors.value = err.fields
      toast.error('Connexion impossible', err.message)
    } else {
      toast.error('Erreur inattendue', (err as Error).message)
    }
  } finally {
    submitting.value = false
  }
}

async function handleRegister() {
  if (!validateRegister()) return
  submitting.value = true
  try {
    const user = await signUp({
      firstName: registerForm.firstName,
      lastName: registerForm.lastName,
      email: registerForm.email,
      password: registerForm.password,
    })
    toast.success('Compte créé', `Bienvenue ${user.firstName} !`)
    router.push((route.query.redirect as string) || '/account')
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.fields) fieldErrors.value = err.fields
      toast.error("Inscription impossible", err.message)
    } else {
      toast.error('Erreur inattendue', (err as Error).message)
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <RouterLink to="/" class="brand">GROVE</RouterLink>

      <div class="tabs">
        <button
          :class="['tab', { active: mode === 'login' }]"
          @click="switchMode('login')"
          type="button"
        >Connexion</button>
        <button
          :class="['tab', { active: mode === 'register' }]"
          @click="switchMode('register')"
          type="button"
        >Créer un compte</button>
      </div>

      <form v-if="mode === 'login'" class="form" @submit.prevent="handleLogin">
        <h1 class="title">Bon retour parmi nous</h1>
        <p class="sub">Connectez-vous pour accéder à vos commandes.</p>

        <div class="field" :class="{ error: fieldErrors.email }">
          <label>Email</label>
          <input type="email" v-model="loginForm.email" placeholder="you@grove.coffee" autocomplete="email" />
          <span v-if="fieldErrors.email" class="err">{{ fieldErrors.email }}</span>
        </div>
        <div class="field" :class="{ error: fieldErrors.password }">
          <label>Mot de passe</label>
          <input type="password" v-model="loginForm.password" placeholder="••••••••" autocomplete="current-password" />
          <span v-if="fieldErrors.password" class="err">{{ fieldErrors.password }}</span>
        </div>

        <button type="submit" class="btn primary" :disabled="submitting">
          {{ submitting ? 'Connexion…' : 'Se connecter' }}
        </button>

        <div class="demo">
          <p class="demo-title">Comptes de démo</p>
          <div class="demo-grid">
            <button type="button" class="demo-btn" @click="loginForm.email='admin@grove.coffee'; loginForm.password='admin123'">
              <strong>Admin</strong>
              <span>admin@grove.coffee</span>
            </button>
            <button type="button" class="demo-btn" @click="loginForm.email='client@grove.coffee'; loginForm.password='client123'">
              <strong>Client</strong>
              <span>client@grove.coffee</span>
            </button>
          </div>
        </div>
      </form>

      <form v-else class="form" @submit.prevent="handleRegister">
        <h1 class="title">Créer votre compte</h1>
        <p class="sub">Rejoignez la communauté Grove en quelques secondes.</p>

        <div class="row">
          <div class="field" :class="{ error: fieldErrors.firstName }">
            <label>Prénom</label>
            <input type="text" v-model="registerForm.firstName" autocomplete="given-name" />
            <span v-if="fieldErrors.firstName" class="err">{{ fieldErrors.firstName }}</span>
          </div>
          <div class="field" :class="{ error: fieldErrors.lastName }">
            <label>Nom</label>
            <input type="text" v-model="registerForm.lastName" autocomplete="family-name" />
            <span v-if="fieldErrors.lastName" class="err">{{ fieldErrors.lastName }}</span>
          </div>
        </div>
        <div class="field" :class="{ error: fieldErrors.email }">
          <label>Email</label>
          <input type="email" v-model="registerForm.email" autocomplete="email" />
          <span v-if="fieldErrors.email" class="err">{{ fieldErrors.email }}</span>
        </div>
        <div class="field" :class="{ error: fieldErrors.password }">
          <label>Mot de passe</label>
          <input type="password" v-model="registerForm.password" autocomplete="new-password" />
          <span v-if="fieldErrors.password" class="err">{{ fieldErrors.password }}</span>
        </div>
        <div class="field" :class="{ error: fieldErrors.confirm }">
          <label>Confirmer</label>
          <input type="password" v-model="registerForm.confirm" autocomplete="new-password" />
          <span v-if="fieldErrors.confirm" class="err">{{ fieldErrors.confirm }}</span>
        </div>

        <button type="submit" class="btn primary" :disabled="submitting">
          {{ submitting ? 'Création…' : 'Créer mon compte' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: linear-gradient(135deg, #F7F4EF 0%, #EDE8E1 100%);
}
.auth-card {
  background: #fff;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);
  width: 100%;
  max-width: 460px;
}
.brand {
  display: block;
  text-align: center;
  font-family: 'Playfair Display', serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1C1C1C;
  text-decoration: none;
  letter-spacing: 0.08em;
  margin-bottom: 2rem;
}
.tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #F0EDE8;
  border-radius: 10px;
  padding: 4px;
  margin-bottom: 2rem;
}
.tab {
  background: none;
  border: none;
  padding: 0.65rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #6B6B6B;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
}
.tab.active {
  background: #fff;
  color: #1C1C1C;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}
.title {
  font-family: 'Playfair Display', serif;
  font-size: 1.5rem;
  color: #1C1C1C;
  margin: 0 0 0.35rem;
}
.sub {
  color: #6B6B6B;
  font-size: 0.88rem;
  margin: 0 0 1.5rem;
}
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1rem;
}
.field label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #4B4B4B;
}
.field input {
  padding: 0.72rem 0.9rem;
  border: 1.5px solid #E0E0E0;
  border-radius: 8px;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;
}
.field input:focus { border-color: #3D6B4F; }
.field.error input { border-color: #E53935; }
.err { color: #E53935; font-size: 0.75rem; }

.btn {
  width: 100%;
  padding: 0.9rem;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  margin-top: 0.5rem;
}
.btn.primary { background: #3D6B4F; color: #fff; }
.btn.primary:hover:not(:disabled) { background: #2d5239; }
.btn:disabled { opacity: 0.7; cursor: not-allowed; }

.demo {
  margin-top: 1.75rem;
  padding-top: 1.5rem;
  border-top: 1px dashed #E0DDD8;
}
.demo-title {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #888;
  margin: 0 0 0.75rem;
  text-align: center;
}
.demo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
.demo-btn {
  text-align: left;
  background: #F7F4EF;
  border: 1.5px solid transparent;
  border-radius: 8px;
  padding: 0.6rem 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}
.demo-btn:hover {
  border-color: #3D6B4F;
  background: #fff;
}
.demo-btn strong {
  display: block;
  font-size: 0.78rem;
  color: #3D6B4F;
}
.demo-btn span {
  font-size: 0.7rem;
  color: #6B6B6B;
}
@media (max-width: 520px) {
  .auth-card { padding: 1.75rem; }
  .row { grid-template-columns: 1fr; }
}
</style>
