import { reactive, computed } from 'vue'
import {
  login as apiLogin,
  register as apiRegister,
  fetchMe,
  setToken,
  type AuthUser,
} from '../services/api'

const USER_KEY = 'grove_user'
const TOKEN_KEY = 'grove_token'

interface AuthState {
  user: AuthUser | null
  ready: boolean
}

function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

const state = reactive<AuthState>({
  user: loadUser(),
  ready: false,
})

function persistUser(user: AuthUser | null) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
  else localStorage.removeItem(USER_KEY)
}

export function useAuth() {
  const isAuthenticated = computed(() => !!state.user)
  const isAdmin = computed(() => state.user?.role === 'admin')

  async function signIn(email: string, password: string) {
    const res = await apiLogin(email, password)
    setToken(res.token)
    state.user = res.user
    persistUser(res.user)
    return res.user
  }

  async function signUp(payload: { firstName: string; lastName: string; email: string; password: string }) {
    const res = await apiRegister(payload)
    setToken(res.token)
    state.user = res.user
    persistUser(res.user)
    return res.user
  }

  function signOut() {
    setToken(null)
    state.user = null
    persistUser(null)
  }

  async function refresh() {
    if (!localStorage.getItem(TOKEN_KEY)) {
      state.ready = true
      return
    }
    try {
      const res = await fetchMe()
      state.user = res.user
      persistUser(res.user)
    } catch {
      signOut()
    } finally {
      state.ready = true
    }
  }

  return { state, isAuthenticated, isAdmin, signIn, signUp, signOut, refresh }
}
