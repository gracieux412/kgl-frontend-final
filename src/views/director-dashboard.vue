<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from '../utils/axios';
import { useToast } from '../composables/useToast';
import { useAuthStore } from '../stores/auth';

const { addToast } = useToast();
const auth = useAuthStore();
const loading = ref(false);

// Summary data
const summaryData = ref({
  totalSales: 0,
  totalProcurement: 0,
  totalStock: 0,
  totalSalesAmount: 0,
  totalProcurementCost: 0,
  outstandingCredit: 0
});

// Monitoring data
const monitoring = ref({
  creditSales: []
});

// Fetch all dashboard data
const fetchDashboardData = async () => {
  loading.value = true;
  try {
    const [
      statsRes,
      creditsRes
    ] = await Promise.all([
      axios.get('/admin/stats/overview'),
      axios.get('/credits')
    ]).catch(() => [null, null]);

    if (statsRes?.data?.data) {
      summaryData.value = statsRes.data.data;
    }

    if (creditsRes?.data?.body) {
      monitoring.value.creditSales = creditsRes.data.body;
    }
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    addToast('Failed to load dashboard data', 'error');
  } finally {
    loading.value = false;
  }
};

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX'
  }).format(amount);
};

onMounted(() => {
  fetchDashboardData();
});
</script>

<template>
  <div class="director-dashboard">
    <!-- Header -->
    <div class="dashboard-header mb-5">
      <h1 class="mb-0">Director Dashboard</h1>
      <small class="text-white-50">Comprehensive business intelligence and oversight</small>
    </div>

    <!-- Summary Cards -->
    <div class="summary-section mb-5">
      <div class="row">
        <div class="col-md-3 mb-4">
          <div class="card text-white bg-info h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title text-uppercase opacity-75">Total Sales (UGX)</h6>
                  <h3 class="mb-0">{{ formatCurrency(summaryData.totalSalesAmount) }}</h3>
                </div>
                <i class="bi bi-graph-up fs-1"></i>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-3 mb-4">
          <div class="card text-white bg-primary h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title text-uppercase opacity-75">Procurement Cost (UGX)</h6>
                  <h3 class="mb-0">{{ formatCurrency(summaryData.totalProcurementCost) }}</h3>
                </div>
                <i class="bi bi-basket fs-1"></i>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-4 mb-4">
          <div class="card text-white bg-warning h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title text-uppercase opacity-75">Outstanding Credit</h6>
                  <h3 class="mb-0">{{ formatCurrency(summaryData.outstandingCredit) }}</h3>
                </div>
                <i class="bi bi-credit-card fs-1"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Monitoring Section -->
    <div v-if="!loading" class="monitoring-section">
      <div class="card shadow-sm border-0">
        <div class="card-header bg-white py-3">
          <h5 class="mb-0 fw-bold">Credit Sales Records</h5>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead class="bg-light">
                <tr>
                  <th>Buyer</th>
                  <th>Contacts</th>
                  <th>Amount Due</th>
                  <th>Agent</th>
                  <th>Due Date</th>
                  <th>Produce</th>
                  <th>Tonnage</th>
                  <th>Branch</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="monitoring.creditSales.length === 0">
                  <td colspan="8" class="text-center py-4 text-muted">No credit sales records found</td>
                </tr>
                <tr v-for="c in monitoring.creditSales" :key="c._id">
                  <td class="fw-medium">{{ c.buyerName }}</td>
                  <td>{{ c.contacts }}</td>
                  <td class="text-danger fw-bold">{{ formatCurrency(c.amountDue) }}</td>
                  <td>{{ c.salesAgentName }}</td>
                  <td>{{ new Date(c.dueDate).toLocaleDateString() }}</td>
                  <td>{{ c.produceName }} ({{ c.produceType }})</td>
                  <td>{{ c.tonnage }} kg</td>
                  <td><span class="badge bg-secondary opacity-75">{{ c.branch }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3 text-muted">Loading dashboard data...</p>
    </div>
  </div>
</template>

<style scoped>
.director-dashboard {
  background: #f8f9fa;
  padding: 30px;
  border-radius: 10px;
}

.dashboard-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  border-radius: 10px;
  color: white;
}

.dashboard-header h1 {
  font-weight: 700;
  font-size: 2.5rem;
}

.time-period-selector {
  width: 150px;
}

.time-period-selector .form-select {
  border-radius: 5px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
}

.time-period-selector .form-select:focus {
  border-color: white;
  box-shadow: 0 0 0 0.2rem rgba(255, 255, 255, 0.25);
}

.metric-card {
  transition: all 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1) !important;
}

.tabs-navigation .nav-tabs {
  border-bottom: 2px solid #dee2e6;
}

.tabs-navigation .nav-link {
  border: none;
  color: #6c757d;
  font-weight: 500;
  padding: 12px 20px;
  transition: all 0.3s ease;
  position: relative;
}

.tabs-navigation .nav-link:hover {
  color: #495057;
}

.tabs-navigation .nav-link.active {
  color: #667eea;
  border-bottom: 3px solid #667eea;
  background: transparent;
}

.tab-pane-content {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.card {
  transition: all 0.3s ease;
}

.card:hover {
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08) !important;
}

.card-header {
  border-bottom: 1px solid #dee2e6;
  font-weight: 600;
}

.border-left-warning {
  border-left: 4px solid #ffc107 !important;
}

.border-left-info {
  border-left: 4px solid #0dcaf0 !important;
}

.table thead {
  background-color: #f8f9fa;
  font-weight: 600;
}

.badge {
  font-weight: 500;
  padding: 6px 10px;
}

.progress {
  border-radius: 5px;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .dashboard-header {
    padding: 20px;
  }

  .dashboard-header h1 {
    font-size: 1.8rem;
  }

  .tabs-navigation .nav-link {
    padding: 10px 15px;
    font-size: 0.9rem;
  }

  .metric-card {
    margin-bottom: 15px;
  }
}
</style>
