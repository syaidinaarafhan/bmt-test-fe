<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NSpin } from 'naive-ui'
import axiosInstance from '@/lib/axios'

const router = useRouter()

// User data
const user = ref({
  nama: '',
  email: '',
  saldo: 0
})
const isLoadingUser = ref(true)

// History state
const historyData = ref(null)
const isLoadingHistory = ref(false)

// Load user data and history
onMounted(async () => {
  try {
    const response = await axiosInstance.get('/detailUser')
    
    if (response.status !== 200) {
      throw new Error('Failed to fetch user details')
    }
    
    user.value = response.data
    isLoadingUser.value = false
    
    // Load history
    await loadHistory()
  } catch (error) {
    console.error('Failed to load user data:', error)
    isLoadingUser.value = false
  }
})

// Load History
const loadHistory = async () => {
  isLoadingHistory.value = true
  try {
    const response = await axiosInstance.get('/history')
    historyData.value = response.data
  } catch (error) {
    console.error('Failed to load history:', error)
  } finally {
    isLoadingHistory.value = false
  }
}

// Format rupiah
const formatRupiah = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount)
}

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Get transaction color class
const getTransactionColorClass = (jenisPembayaran) => {
  return jenisPembayaran === 'TOP UP' ? 'transaction-topup' : 'transaction-payment'
}

const goBack = () => {
  router.push('/member')
}

const goToServices = () => {
  router.push('/member')
}
</script>

<template>
  <div class="history-container">
    <!-- Header -->

    <header class="topup-header">
      <button class="back-btn-header" @click="goBack">
        ← Kembali
      </button>

      <h1 class="topup-title">Riwayat Transaksi</h1>
      <p v-if="!isLoadingUser" class="user-info">
            <span class="user-name">{{ user.nama }}</span>
      </p>
    </header>

    <!-- Main Content -->
    <main class="history-main">
      <n-spin :show="isLoadingUser">
        <!-- Current Balance Card -->
        <div class="balance-card">
          <div class="balance-content">
            <p class="balance-label">Saldo Saat Ini</p>
            <h2 class="balance-amount">{{ formatRupiah(user.saldo) }}</h2>
          </div>
        </div>

        <!-- History Section -->
        <div class="history-section">
          <div class="section-header">
            <h3 class="section-title">Semua Transaksi</h3>
            <p class="section-subtitle">Riwayat lengkap aktivitas transaksi Anda</p>
          </div>
          
          <!-- Loading History -->
          <div v-if="isLoadingHistory" class="history-placeholder">
            <n-spin size="large" />
            <p style="margin-top: 1rem">Memuat riwayat...</p>
          </div>
          
          <!-- History List -->
          <div v-else-if="historyData && historyData.transaksi && historyData.transaksi.length > 0" class="history-list">
            <div
              v-for="transaction in historyData.transaksi"
              :key="transaction.id"
              class="history-item"
              :class="getTransactionColorClass(transaction.jenis_pembayaran)"
            >
              <div class="history-details">
                <div class="history-header">
                  <h4 class="history-name">{{ transaction.nama_pembayaran }}</h4>
                  <span 
                    class="history-amount"
                    :class="transaction.jenis_pembayaran === 'TOP UP' ? 'amount-positive' : 'amount-negative'"
                  >
                    {{ transaction.jenis_pembayaran === 'TOP UP' ? '+' : '-' }}
                    {{ formatRupiah(transaction.nominal) }}
                  </span>
                </div>
                <div class="history-meta">
                  <span class="history-invoice">{{ transaction.invoice_number }}</span>
                  <span class="history-date">{{ formatDate(transaction.createdAt) }}</span>
                </div>
                <div class="history-type-badge" :class="transaction.jenis_pembayaran === 'TOP UP' ? 'badge-topup' : 'badge-payment'">
                  {{ transaction.jenis_pembayaran }}
                </div>
              </div>
            </div>
          </div>
          
          <!-- Empty State -->
          <div v-else class="history-placeholder">
            <div class="empty-state-icon"></div>
            <p class="empty-state-text">Belum ada riwayat transaksi</p>
            <n-button 
              type="primary"
              @click="goToServices"
              style="margin-top: 1rem"
            >
              Mulai Berbelanja
            </n-button>
          </div>
        </div>
      </n-spin>
    </main>
  </div>
</template>

<style scoped>
.history-container {
  min-height: 100vh;
  background: #f7f9fc;
}

/* ==== HEADER ==== */
.topup-header {
  position: relative;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  padding: 1.25rem 2rem;
  text-align: center;
}

.back-btn-header {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  padding: 0.45rem 0.9rem;
  background: #f0f4ff;
  border: 1px solid #dce7ff;
  border-radius: 8px;
  color: #0f3ea8;
  font-weight: 600;
  cursor: pointer;
  transition: 0.15s ease;
}

.back-btn-header:hover {
  background: #e3ecff;
}

.topup-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  color: #1e293b;
}

.user-info {
  margin: 0;
}

.user-name {
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
}

/* Main Section */
.history-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

/* Balance Card */
.balance-card {
  background: #ffffff;
  border-radius: 1rem;
  padding: 1.8rem 2rem;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
  text-align: center;
  border: 1px solid #e5e7eb;
}

.balance-label {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0 0 0.4rem 0;
}

.balance-amount {
  font-size: 2.4rem;
  font-weight: 700;
  color: #0F62FE;
  margin: 0;
}

/* History Section */
.history-section {
  background: #ffffff;
  border-radius: 1rem;
  padding: 2rem;
  border: 1px solid #e5e7eb;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.04);
}

.section-header {
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.4rem 0;
}

.section-subtitle {
  color: #6b7280;
  margin: 0;
}

/* Loading / Empty */
.history-placeholder {
  padding: 3rem;
  text-align: center;
  color: #9ca3af;
  background: #f3f4f6;
  border-radius: 0.5rem;
  border: 1px dashed #d1d5db;
}

.empty-state-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state-text {
  font-size: 1.1rem;
  color: #6b7280;
  margin: 0;
}

/* History List */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.history-item {
  display: flex;
  gap: 1rem;
  padding: 1.3rem 1.4rem;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 0.9rem;
  transition: 0.18s;
}

.history-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  transform: translateY(-2px);
}

.history-item.transaction-topup {
  border-left: 4px solid #10b981;
}

.history-item.transaction-payment {
  border-left: 4px solid #0F62FE;
}

.history-icon {
  font-size: 2.2rem;
  width: 55px;
  height: 55px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border-radius: 0.65rem;
  flex-shrink: 0;
}

.history-details {
  flex: 1;
  min-width: 0;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.history-name {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.history-amount {
  font-size: 1.15rem;
  font-weight: 700;
  white-space: nowrap;
}

.amount-positive {
  color: #10b981;
}

.amount-negative {
  color: #ef4444;
}

.history-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-bottom: 0.5rem;
}

.history-invoice {
  font-size: 0.85rem;
  color: #6b7280;
  background: #eef2ff;
  padding: 0.3rem 0.55rem;
  border-radius: 0.3rem;
  font-family: monospace;
}

.history-date {
  font-size: 0.85rem;
  color: #6b7280;
}

.history-type-badge {
  display: inline-block;
  padding: 0.25rem 0.7rem;
  border-radius: 0.35rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.badge-topup {
  background: #ecfdf5;
  color: #065f46;
}

.badge-payment {
  background: #e7f0ff;
  color: #0F62FE;
}

/* Responsive */
@media (max-width: 768px) {
  .history-header {
    padding: 1rem;
  }

  .history-main {
    padding: 1rem;
  }

  .history-item {
    flex-direction: column;
  }

  .history-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
