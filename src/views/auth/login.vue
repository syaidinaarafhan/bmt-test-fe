<!-- src/views/Login.vue -->
<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute  } from 'vue-router'
import { useAuthStore } from '../../lib/auth.js'
import axiosInstance  from '../../lib/axios.js'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const form = reactive({ email: '', password: '' })
const loading = ref(false)
const error = ref('')

async function onSubmit() {
  error.value = ''
  loading.value = true
  try {
    const response = await axiosInstance.post('/login', { email: form.email, password: form.password })
    auth.setUser(response.data.user)
    auth.hydrated = true

    const fallback = auth.role === 'admin' ? '/admin' : '/member'
    router.push(route.query.redirect || fallback)
  } catch (e) {
    error.value =
      e.response?.data?.error ||
      e.response?.data?.message ||
      e.message ||
      'Login gagal'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page">
    <div class="wrap">
      <h1 class="title">Selamat Datang</h1>
      <p class="subtitle">Silakan Login Dengan Akun Anda</p>

      <form class="form" @submit.prevent="onSubmit">
        <label class="label">Email</label>
        <input
          v-model="form.email"
          class="input"
          placeholder="Email"
          autocomplete="username"
          required
        />

        <label class="label">Password</label>
        <input
          v-model="form.password"
          type="password"
          class="input"
          placeholder="Password"
          autocomplete="current-password"
          required
        />

        <button class="btn" :disabled="loading">
          {{ loading ? 'Memproses…' : 'Login' }}
        </button>

        <div class="register-link">
          <p>Belum punya akun? <router-link to="/register" class="link">Daftar di sini</router-link></p>
        </div>

        <p v-if="error" class="error">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<style scoped>

.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f6fa;
  padding: 1rem;
}

.wrap {
  background: white;
  border-radius: 1rem;
  padding: 2.5rem 2rem;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05);
  width: 100%;
  max-width: 420px;
}

.title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.4rem 0;
  text-align: center;
}

.subtitle {
  color: #6b7280;
  text-align: center;
  margin: 0 0 1.8rem 0;
  font-size: 0.95rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.label {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.3rem;
  font-size: 0.85rem;
}

.input {
  width: 100%;
  padding: 0.8rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.6rem;
  font-size: 1rem;
  transition: border-color 0.15s, box-shadow 0.15s;
  box-sizing: border-box;
}

.input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59,130,246,0.15);
}

.btn {
  width: 100%;
  padding: 0.9rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.6rem;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s, transform 0.15s;
  margin-top: 0.5rem;
}

.btn:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  background: #fee2e2;
  border: 1px solid #fecaca;
  color: #991b1b;
  padding: 0.8rem;
  border-radius: 0.5rem;
  text-align: center;
  font-size: 0.85rem;
}

.register-link {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1.4rem;
  border-top: 1px solid #e5e7eb;
}

.register-link p {
  color: #6b7280;
  margin: 0;
  font-size: 0.9rem;
}

.link {
  color: #3b82f6;
  font-weight: 600;
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

@media (max-width: 480px) {
  .wrap {
    padding: 2rem 1.4rem;
  }
  
  .title {
    font-size: 1.6rem;
  }
}


</style>
