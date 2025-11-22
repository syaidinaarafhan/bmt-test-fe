<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { logoutAuth } from '@/composables/logoutAuth.js'
import { NModal, NButton, NSpin } from 'naive-ui'
import axiosInstance from '@/lib/axios'

const router = useRouter()
const { logout, isLoggingOut } = logoutAuth()
const isLogoutModalOpen = ref(false)

// User data
const user = ref({
  id: '',
  nama: '',
  email: '',
  saldo: 0,
  role: '',
  createdAt: '',
  updatedAt: ''
})
const isLoadingUser = ref(true)

// Services data
const services = ref([])
const isLoadingServices = ref(false)

// Transaction state
const isProcessingTransaction = ref(false)
const selectedService = ref(null)
const showConfirmModal = ref(false)
const transactionResult = ref(null)
const showResultModal = ref(false)

// Load user data
onMounted(async () => {
  try {
    const response = await axiosInstance.get('/detailUser')
    
    if (response.status !== 200) {
      throw new Error('Failed to fetch user details')
    }
    
    user.value = response.data
    isLoadingUser.value = false
    
    // Load services setelah user data berhasil dimuat
    await loadServices()
  } catch (error) {
    console.error('Failed to load user data:', error)
    isLoadingUser.value = false
  }
})

// Load services
const loadServices = async () => {
  isLoadingServices.value = true
  try {
    const response = await axiosInstance.get('/service')
    services.value = response.data
  } catch (error) {
    console.error('Failed to load services:', error)
  } finally {
    isLoadingServices.value = false
  }
}

// Reload user data (untuk refresh saldo setelah transaksi)
const reloadUserData = async () => {
  try {
    const response = await axiosInstance.get('/detailUser')
    user.value = response.data
  } catch (error) {
    console.error('Failed to reload user data:', error)
  }
}

// Handle payment confirmation
const handlePaymentClick = (service) => {
  selectedService.value = service
  showConfirmModal.value = true
}

// Process transaction
const processTransaction = async () => {
  if (!selectedService.value) return
  
  isProcessingTransaction.value = true
  showConfirmModal.value = false
  
  try {
    const response = await axiosInstance.post('/transaction', {
      kode_service: selectedService.value.kode_service
    })
    
    // Transaksi sukses
    transactionResult.value = {
      success: true,
      data: response.data
    }
    
    // Reload saldo user
    await reloadUserData()
    
  } catch (error) {
    // Transaksi gagal
    transactionResult.value = {
      success: false,
      message: error.response?.data?.error || 'Transaksi gagal. Silakan coba lagi.'
    }
  } finally {
    isProcessingTransaction.value = false
    showResultModal.value = true
    selectedService.value = null
  }
}

// Close result modal
const closeResultModal = () => {
  showResultModal.value = false
  transactionResult.value = null
}

// Navigate to pages
const goToTopUp = () => {
  router.push('/topUp')
}

const goToHistory = () => {
  router.push('/historyTransaction')
}

// Format rupiah
const formatRupiah = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount)
}

function showLogoutModal() {
  isLogoutModalOpen.value = true
}

async function handleLogout() {
  await logout()
  isLogoutModalOpen.value = false
}
</script>

<template>
  <div class="dashboard-container">
    <!-- Header -->
    <header class="dashboard-header">
      <div class="header-content">
        <div class="header-left">
          <h1 class="dashboard-title">Member Dashboard</h1>
          <p v-if="!isLoadingUser" class="user-info">
            <span class="user-name">Hai {{ user.nama }}</span>
          </p>
        </div>
        <button 
          class="logout-btn" 
          @click="showLogoutModal"
          :disabled="isLoggingOut"
          title="Logout"
        >
          {{ isLoggingOut ? '...' : 'Logout →' }}
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="dashboard-main">
      <n-spin :show="isLoadingUser">
        <!-- Saldo Card -->
        <div class="saldo-card">
          <div class="saldo-content">
            <div class="saldo-info">
              <p class="saldo-label">Saldo Anda</p>
              <h2 class="saldo-amount">{{ formatRupiah(user.saldo) }}</h2>
            </div>
            <div class="saldo-actions">
              <n-button 
                type="primary" 
                size="large"
                @click="goToTopUp"
                class="action-btn"
              >
                Top Up Saldo
              </n-button>
              <n-button 
                type="default" 
                size="large"
                @click="goToHistory"
                class="action-btn"
              >
                Riwayat
              </n-button>
            </div>
          </div>
        </div>

        <!-- Services Section -->
        <div class="content-section">
          <div class="services-section">
            <h3 class="section-title">Layanan Pembayaran</h3>
            <p class="section-subtitle">Pilih layanan yang ingin Anda bayar</p>
            
            <!-- Loading Services -->
            <div v-if="isLoadingServices" class="services-placeholder">
              <n-spin size="large" />
              <p style="margin-top: 1rem">Memuat layanan...</p>
            </div>
            
            <!-- Services Grid -->
            <div v-else-if="services.length > 0" class="services-grid">
              <div 
                v-for="service in services" 
                :key="service.id"
                class="service-card"
              >
                <h4 class="service-name">{{ service.kode_service }}</h4>
                <p class="service-description">{{ service.deskripsi }}</p>
                <div class="service-price">{{ formatRupiah(service.harga) }}</div>
                <n-button 
                  type="primary" 
                  block
                  size="large"
                  @click="handlePaymentClick(service)"
                  :disabled="isProcessingTransaction"
                  class="payment-btn"
                >
                  Bayar Sekarang
                </n-button>
              </div>
            </div>
            
            <!-- Empty State -->
            <div v-else class="services-placeholder">
              <p>Belum ada layanan tersedia</p>
            </div>
          </div>
        </div>
      </n-spin>
    </main>

    <!-- Logout Modal -->
    <n-modal
      v-model:show="isLogoutModalOpen"
      preset="dialog"
      title="Konfirmasi Logout"
      content="Apakah Anda yakin ingin keluar?"
      positive-text="Ya, Logout"
      :positive-button-props="{ loading: isLoggingOut }"
      negative-text="Batal"
      :negative-disabled="isLoggingOut"
      @positive-click="handleLogout"
      @negative-click="isLogoutModalOpen = false"
    />

    <!-- Payment Confirmation Modal -->
    <n-modal
      v-model:show="showConfirmModal"
      preset="dialog"
      title="Konfirmasi Pembayaran"
      :positive-text="'Bayar ' + (selectedService ? formatRupiah(selectedService.harga) : '')"
      negative-text="Batal"
      @positive-click="processTransaction"
    >
      <div v-if="selectedService" class="confirm-modal-content">
        <p><strong>Layanan:</strong> {{ selectedService.kode_service }}</p>
        <p><strong>Deskripsi:</strong> {{ selectedService.deskripsi }}</p>
        <p><strong>Harga:</strong> {{ formatRupiah(selectedService.harga) }}</p>
        <div class="saldo-info-modal">
          <p><strong>Saldo Anda:</strong> {{ formatRupiah(user.saldo) }}</p>
          <p><strong>Saldo Setelah Bayar:</strong> 
            <span :class="user.saldo >= selectedService.harga ? 'text-success' : 'text-danger'">
              {{ formatRupiah(user.saldo - selectedService.harga) }}
            </span>
          </p>
        </div>
      </div>
    </n-modal>

    <!-- Transaction Result Modal -->
    <n-modal
      v-model:show="showResultModal"
      preset="dialog"
      :title="transactionResult?.success ? 'Transaksi Berhasil' : 'Transaksi Gagal'"
      positive-text="OK"
      @positive-click="closeResultModal"
    >
      <div v-if="transactionResult" class="result-modal-content">
        <div v-if="transactionResult.success">
          <p><strong>No. Invoice:</strong> {{ transactionResult.data.invoice_number }}</p>
          <p><strong>Layanan:</strong> {{ transactionResult.data.nama_pembayaran }}</p>
          <p><strong>Nominal:</strong> {{ formatRupiah(transactionResult.data.nominal) }}</p>
          <p><strong>Tanggal:</strong> {{ new Date(transactionResult.data.createdAt).toLocaleString('id-ID') }}</p>
          <div class="success-message">
            <p>✨ Pembayaran Anda telah berhasil diproses!</p>
            <p>Saldo terbaru: <strong>{{ formatRupiah(user.saldo) }}</strong></p>
          </div>
        </div>
        <div v-else class="error-message">
          <p>{{ transactionResult.message }}</p>
        </div>
      </div>
    </n-modal>

    <!-- Processing Overlay -->
    <div v-if="isProcessingTransaction" class="processing-overlay">
      <div class="processing-content">
        <n-spin size="large" />
        <p>Memproses transaksi...</p>
      </div>
    </div>
  </div>
</template>

<style scoped>

.dashboard-container {
  min-height: 100vh;
  background: #f5f6fa; /* Light gray */
}

/* HEADER */
.dashboard-header {
  background: #ffffff;
  padding: 1.25rem 2rem;
  border-bottom: 1px solid #e5e7eb;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dashboard-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.user-info {
  margin-top: 0.25rem;
}

.user-name {
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
}

.user-email {
  font-size: 0.875rem;
  color: #6b7280;
}

/* Logout Button */
.logout-btn {
  padding: 0.6rem 1.25rem;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 0.45rem;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.logout-btn:hover:not(:disabled) {
  background: #dc2626;
}

/* MAIN */
.dashboard-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

/* SALDO CARD */
.saldo-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
  padding: 1.75rem;
  box-shadow: 0 4px 16px rgba(0,0,0,0.04);
  margin-bottom: 2rem;
}

.saldo-label {
  font-size: 0.9rem;
  color: #6b7280;
}

.saldo-amount {
  font-size: 2.2rem;
  color: #1f2937;
  font-weight: 700;
  margin-top: 0.25rem;
}

/* ACTION BUTTONS */
.action-btn {
  min-width: 140px;
}

/* CONTENT SECTION */
.content-section {
  background: white;
  border-radius: 0.75rem;
  padding: 1.75rem;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 14px rgba(0,0,0,0.03);
}

.section-title {
  font-size: 1.35rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.3rem;
}

.section-subtitle {
  color: #6b7280;
  margin-bottom: 1.25rem;
}

/* SERVICES GRID */
.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}

.service-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
}

.service-card:hover {
  border-color: #3b82f6;
  box-shadow: 0 6px 18px rgba(59,130,246,0.12);
  transform: translateY(-3px);
}

.service-name {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
}

.service-description {
  font-size: 0.875rem;
  color: #6b7280;
  text-align: center;
  margin: 0.5rem 0 1rem;
}

.service-price {
  text-align: center;
  color: #2563eb;
  font-weight: 700;
  font-size: 1.3rem;
  margin-bottom: 1rem;
}

/* MODAL TEXT */
.confirm-modal-content p,
.result-modal-content p {
  color: #374151;
  margin: 0.4rem 0;
}

.success-message {
  background: #e7f9ef;
  color: #047857;
  padding: 1rem;
  border-radius: 0.5rem;
  text-align: center;
  margin-top: 1rem;
}

.error-message {
  background: #feecec;
  color: #b91c1c;
  padding: 1rem;
  border-radius: 0.5rem;
  text-align: center;
  margin-top: 1rem;
}

/* OVERLAY LOADING */
.processing-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.processing-content {
  background: white;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 4px 14px rgba(0,0,0,0.15);
  text-align: center;
}

/* RESPONSIVE */
@media (max-width: 768px) {
  .services-grid {
    grid-template-columns: 1fr;
  }

  .saldo-amount {
    font-size: 1.8rem;
  }
}


</style>