<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NSpin, NInput, NInputNumber, NModal } from 'naive-ui'
import axiosInstance from '@/lib/axios'

const router = useRouter()

// User data
const user = ref({
  id: '',
  nama: '',
  email: '',
  saldo: 0
})
const isLoadingUser = ref(true)

// Top up state
const topupAmount = ref(null)
const isProcessingTopup = ref(false)
const topupError = ref('')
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
  } catch (error) {
    console.error('Failed to load user data:', error)
    isLoadingUser.value = false
  }
})

// Reload user data
const reloadUserData = async () => {
  try {
    const response = await axiosInstance.get('/detailUser')
    user.value = response.data
  } catch (error) {
    console.error('Failed to reload user data:', error)
  }
}

// Handle Top Up
const handleTopup = async () => {
  topupError.value = ''
  
  // Validasi
  if (!topupAmount.value || topupAmount.value <= 0) {
    topupError.value = 'Nominal top up harus lebih dari 0'
    return
  }
  
  if (topupAmount.value < 10000) {
    topupError.value = 'Minimal top up adalah Rp 10.000'
    return
  }
  
  isProcessingTopup.value = true
  
  try {
    const response = await axiosInstance.post('/topup', {
      saldo: topupAmount.value
    })
    
    // Top up sukses
    transactionResult.value = {
      success: true,
      data: response.data
    }
    
    // Reload saldo user
    await reloadUserData()
    
    // Reset form
    topupAmount.value = null
    
    // Show result modal
    showResultModal.value = true
    
  } catch (error) {
    topupError.value = error.response?.data?.error || 'Top up gagal. Silakan coba lagi.'
  } finally {
    isProcessingTopup.value = false
  }
}

// Quick top up amounts
const quickTopupAmounts = [10000, 25000, 50000, 100000, 250000, 500000]

const setQuickTopup = (amount) => {
  topupAmount.value = amount
  topupError.value = ''
}

// Close result modal
const closeResultModal = () => {
  showResultModal.value = false
  transactionResult.value = null
}

// Format rupiah
const formatRupiah = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount)
}

const goBack = () => {
  router.push('/member')
}
</script>

<template>
  <div class="topup-container">
    <!-- Header -->
    <header class="topup-header">
      <button class="back-btn-header" @click="goBack">
        ← Kembali
      </button>

      <h1 class="topup-title">Top Up Saldo</h1>
    </header>


    <!-- Main Content -->
    <main class="topup-main">
      <n-spin :show="isLoadingUser">
        <!-- Current Balance Card -->
        <div class="balance-card">
          <div class="balance-content">
            <p class="balance-label">Saldo Saat Ini</p>
            <h2 class="balance-amount">{{ formatRupiah(user.saldo) }}</h2>
          </div>
        </div>

        <!-- Top Up Form -->
        <div class="topup-form-section">
          <div class="topup-content">
            <!-- Quick Amount Buttons -->
            <div class="quick-amounts">
              <h4 class="quick-amounts-title">Nominal Cepat:</h4>
              <div class="quick-amounts-grid">
                <button
                  v-for="amount in quickTopupAmounts"
                  :key="amount"
                  @click="setQuickTopup(amount)"
                  class="quick-amount-btn"
                  :class="{ active: topupAmount === amount }"
                >
                  {{ formatRupiah(amount) }}
                </button>
              </div>
            </div>
            
            <!-- Custom Amount Input -->
            <div class="custom-amount">
              <h4 class="custom-amount-title">Atau Masukkan Nominal:</h4>
              <n-input-number
                v-model:value="topupAmount"
                :min="10000"
                :step="10000"
                size="large"
                placeholder="Masukkan nominal top up"
                :formatter="(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')"
                :parser="(value) => value.replace(/Rp\s?|(\.*)/g, '')"
                style="width: 100%"
                @focus="topupError = ''"
              />
              <p class="topup-hint">Minimal top up Rp 10.000</p>
            </div>
            
            <!-- Error Message -->
            <div v-if="topupError" class="topup-error">
              {{ topupError }}
            </div>
            
            <!-- Summary -->
            <div v-if="topupAmount && topupAmount >= 10000" class="topup-summary">
              <div class="summary-row">
                <span>Saldo Saat Ini:</span>
                <strong>{{ formatRupiah(user.saldo) }}</strong>
              </div>
              <div class="summary-row">
                <span>Nominal Top Up:</span>
                <strong class="text-primary">{{ formatRupiah(topupAmount) }}</strong>
              </div>
              <div class="summary-divider"></div>
              <div class="summary-row summary-total">
                <span>Saldo Setelah Top Up:</span>
                <strong class="text-success">{{ formatRupiah(user.saldo + topupAmount) }}</strong>
              </div>
            </div>
            
            <!-- Submit Button -->
            <n-button
              type="primary"
              size="large"
              block
              @click="handleTopup"
              :loading="isProcessingTopup"
              :disabled="!topupAmount || topupAmount < 10000"
              class="topup-submit-btn"
            >
              {{ isProcessingTopup ? 'Memproses...' : 'Top Up Sekarang' }}
            </n-button>
          </div>
        </div>
      </n-spin>
    </main>

    <!-- Transaction Result Modal -->
    <n-modal
      v-model:show="showResultModal"
      preset="dialog"
      :title="transactionResult?.success ? 'Top Up Berhasil' : 'Top Up Gagal'"
      positive-text="OK"
      @positive-click="closeResultModal"
    >
      <div v-if="transactionResult" class="result-modal-content">
        <div v-if="transactionResult.success">
          <p><strong>No. Invoice:</strong> {{ transactionResult.data.invoice_number }}</p>
          <p><strong>Jenis:</strong> {{ transactionResult.data.nama_pembayaran }}</p>
          <p><strong>Nominal:</strong> {{ formatRupiah(transactionResult.data.nominal) }}</p>
          <p><strong>Tanggal:</strong> {{ new Date(transactionResult.data.createdAt).toLocaleString('id-ID') }}</p>
          <div class="success-message">
            <p>Top up Anda telah berhasil diproses!</p>
            <p>Saldo terbaru: <strong>{{ formatRupiah(user.saldo) }}</strong></p>
          </div>
        </div>
        <div v-else class="error-message">
          <p>{{ transactionResult.message }}</p>
        </div>
      </div>
    </n-modal>
  </div>
</template>

<style scoped>
/* ==== GLOBAL LAYOUT ==== */
.topup-container {
  min-height: 100vh;
  background: #f5f7fb; /* clean bg */
  padding-bottom: 2rem;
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

/* ==== MAIN CONTENT ==== */
.topup-main {
  max-width: 820px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

/* ==== BALANCE CARD ==== */
.balance-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
  padding: 1.75rem;
  text-align: center;
  box-shadow: 0px 4px 12px rgba(0,0,0,0.04);
  margin-bottom: 2rem;
}

.balance-label {
  font-size: 0.9rem;
  color: #475569;
  margin-bottom: 0.4rem;
}

.balance-amount {
  font-size: 2.2rem;
  font-weight: 700;
  color: #0f62fe;
}

/* ==== FORM SECTION ==== */
.topup-form-section {
  background: #ffffff;
  border-radius: 1rem;
  padding: 2rem;
  border: 1px solid #e5e7eb;
  box-shadow: 0px 4px 10px rgba(0,0,0,0.04);
}

.topup-content {
  max-width: 600px;
  margin: 0 auto;
}

/* Quick Amounts */
.quick-amounts-title {
  font-size: 1rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 1rem;
}

.quick-amounts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 0.75rem;
}

.quick-amount-btn {
  padding: 0.9rem;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  font-weight: 600;
  font-size: 0.95rem;
  color: #334155;
  transition: 0.15s ease;
  cursor: pointer;
}

.quick-amount-btn:hover {
  background: #eef4ff;
  border-color: #0f62fe;
}

.quick-amount-btn.active {
  background: #e8f0ff;
  border-color: #0f62fe;
  color: #0f62fe;
}

/* Custom Input */
.custom-amount-title {
  font-size: 1rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 0.8rem;
}

.topup-hint {
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 0.4rem;
}

/* Error */
.topup-error {
  padding: 1rem;
  background: #ffe5e5;
  border: 1px solid #ffcaca;
  border-radius: 0.5rem;
  color: #b91c1c;
  text-align: center;
  margin-bottom: 1.5rem;
}

/* Summary Card */
.topup-summary {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.25rem;
  margin-bottom: 1.5rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
  color: #374151;
}

.summary-divider {
  height: 1px;
  background: #e2e8f0;
  margin: 1rem 0;
}

.summary-total {
  font-size: 1.15rem;
  font-weight: 700;
}

/* Colors */
.text-primary {
  color: #0f62fe;
}

.text-success {
  color: #16a34a;
}

/* Submit Button */
.topup-submit-btn {
  font-size: 1.1rem;
  padding: 1.2rem;
  border-radius: 0.75rem;
}

/* ==== MODAL ==== */
.result-modal-content p {
  margin: 0.4rem 0;
  color: #374151;
}

.success-message {
  background: #e7f8ee;
  padding: 1rem;
  border-radius: 0.5rem;
  text-align: center;
}

.error-message {
  padding: 1rem;
  background: #ffe2e2;
  border-radius: 0.5rem;
  text-align: center;
  color: #b91c1c;
}

/* ==== RESPONSIVE ==== */
@media (max-width: 768px) {
  .topup-main {
    padding: 1rem;
  }

  .topup-form-section {
    padding: 1.25rem;
  }

  .quick-amounts-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
