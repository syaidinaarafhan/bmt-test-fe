import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/auth/login.vue'
import Register from '../views/auth/register.vue'
import { useAuthStore } from '../lib/auth.js'

const EmployeeDashboard = () => import('../views/dashboard/dashboard.user.vue')
const HistoryTransaction = () => import('../views/transaction/historyTransaction.vue')
const TopUp = () => import('../views/transaction/topUp.vue')

export const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', redirect: '/login' },
        { path: '/login', component: Login },
        { path: '/register', component: Register },

        { path: '/member', component: EmployeeDashboard, meta: { requiresAuth: true } },
        { path: '/historyTransaction', component: HistoryTransaction, meta: { requiresAuth: true } },
        { path: '/topUp', component: TopUp, meta: { requiresAuth: true } },
    ]
})

router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()

  // hydrate sekali setelah reload tab (ambil /auth/me)
  if (!auth.hydrated) {
    await auth.hydrate()
  }

  // rute publik
  if (!to.meta?.requiresAuth) {
    if (to.path === '/login' && auth.isAuthed) {
      return next('/member')
    }
    return next()
  }

  // butuh login
  if (!auth.isAuthed) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  next()
})