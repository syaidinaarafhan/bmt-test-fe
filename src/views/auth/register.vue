<!-- src/views/Register.vue -->
<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import axiosInstance from '../../lib/axios.js'

const router = useRouter()
const form = reactive({ 
  nama: '', 
  email: '', 
  password: '',
  confirmPassword: ''
})
const loading = ref(false)
const error = ref('')
const success = ref(false)

// Password visibility toggles
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// Validasi password
const validatePassword = () => {
  if (form.password.length < 6) {
    return 'Password minimal 6 karakter'
  }
  if (form.password !== form.confirmPassword) {
    return 'Konfirmasi password tidak cocok'
  }
  return null
}

async function onSubmit() {
  error.value = ''
  
  // Validasi form
  if (!form.nama.trim()) {
    error.value = 'Nama lengkap wajib diisi'
    return
  }
  
  if (!form.email.trim()) {
    error.value = 'Email wajib diisi'
    return
  }
  
  // Validasi email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(form.email)) {
    error.value = 'Format email tidak valid'
    return
  }
  
  const passwordError = validatePassword()
  if (passwordError) {
    error.value = passwordError
    return
  }
  
  loading.value = true
  
  try {
    await axiosInstance.post('/register', {
      nama: form.nama,
      email: form.email,
      password: form.password
    })
    
    success.value = true
    
    // Redirect ke login setelah 2 detik
    setTimeout(() => {
      router.push('/login')
    }, 2000)
    
  } catch (e) {
    error.value =
      e.response?.data?.error ||
      e.response?.data?.message ||
      e.message ||
      'Registrasi gagal'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page">
    <div class="wrap">
      <h1 class="title">Buat Akun Baru</h1>
      <p class="subtitle">Daftar untuk mulai menggunakan layanan kami</p>

      <!-- Success Message -->
      <div v-if="success" class="success-box">
        <div class="success-icon">✓</div>
        <h3 class="success-title">Registrasi Berhasil!</h3>
        <p class="success-text">Akun Anda telah dibuat. Mengalihkan ke halaman login...</p>
      </div>

      <!-- Registration Form -->
      <form v-else class="form" @submit.prevent="onSubmit">
        <!-- Nama -->
        <div class="field">
          <label class="label">Nama Lengkap</label>
          <input
            v-model="form.nama"
            class="input"
            placeholder="Masukkan nama lengkap"
            autocomplete="name"
            required
          />
        </div>

        <!-- Email -->
        <div class="field">
          <label class="label">Email</label>
          <input
            v-model="form.email"
            type="email"
            class="input"
            placeholder="Masukkan email"
            autocomplete="email"
            required
          />
        </div>

        <!-- Password -->
        <div class="field">
          <label class="label">Password</label>
          <div class="password-wrapper">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              class="input"
              placeholder="Minimal 6 karakter"
              autocomplete="new-password"
              required
            />
            <button
              type="button"
              class="toggle-password"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? '👁️' : '👁️‍🗨️' }}
            </button>
          </div>
          <p class="hint">Minimal 6 karakter</p>
        </div>

        <!-- Confirm Password -->
        <div class="field">
          <label class="label">Konfirmasi Password</label>
          <div class="password-wrapper">
            <input
              v-model="form.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              class="input"
              placeholder="Ulangi password"
              autocomplete="new-password"
              required
            />
            <button
              type="button"
              class="toggle-password"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              {{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}
            </button>
          </div>
        </div>

        <!-- Error Message -->
        <p v-if="error" class="error">⚠️ {{ error }}</p>

        <!-- Submit Button -->
        <button class="btn" :disabled="loading">
          {{ loading ? 'Memproses…' : '✨ Daftar Sekarang' }}
        </button>

        <!-- Login Link -->
        <div class="login-link">
          <p>Sudah punya akun? <router-link to="/login" class="link">Login di sini</router-link></p>
        </div>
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
  max-width: 480px;
}

.title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
  text-align: center;
}

.subtitle {
  color: #6b7280;
  text-align: center;
  margin: 0 0 2rem 0;
  font-size: 0.95rem;
}

/* Success Box */
.success-box {
  text-align: center;
  padding: 2rem 1rem;
}

.success-icon {
  width: 70px;
  height: 70px;
  background: #10b981;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  color: white;
  margin: 0 auto 1.5rem;
  animation: scaleIn 0.4s ease;
}

@keyframes scaleIn {
  from { transform: scale(0); }
  to { transform: scale(1); }
}

.success-title {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.success-text {
  color: #6b7280;
  margin: 0;
  font-size: 0.9rem;
}

/* Form */
.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
}

.label {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.4rem;
  font-size: 0.85rem;
}

.input {
  width: 100%;
  padding: 0.85rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.65rem;
  font-size: 1rem;
  transition: border-color 0.15s, box-shadow 0.15s;
  box-sizing: border-box;
}

.input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59,130,246,0.15);
}

/* Password Wrapper */
.password-wrapper {
  position: relative;
  width: 100%;
}

.password-wrapper .input {
  padding-right: 3rem;
}

.toggle-password {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.15rem;
  opacity: 0.6;
  transition: opacity 0.2s;
  padding: 0.2rem;
}

.toggle-password:hover {
  opacity: 1;
}

.hint {
  font-size: 0.78rem;
  color: #6b7280;
  margin-top: 0.3rem;
}

/* Button */
.btn {
  width: 100%;
  padding: 0.95rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.65rem;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.15s, transform 0.15s;
  margin-top: 0.4rem;
}

.btn:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Error */
.error {
  background: #fee2e2;
  border: 1px solid #fecaca;
  color: #991b1b;
  padding: 0.8rem;
  border-radius: 0.5rem;
  text-align: center;
  font-size: 0.85rem;
}

/* Login Link */
.login-link {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1.4rem;
  border-top: 1px solid #e5e7eb;
}

.login-link p {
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

/* Responsive */
@media (max-width: 480px) {
  .wrap {
    padding: 2rem 1.4rem;
  }

  .title {
    font-size: 1.6rem;
  }

  .success-icon {
    width: 60px;
    height: 60px;
    font-size: 2.2rem;
  }
}


</style>