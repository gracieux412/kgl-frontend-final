<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from '../utils/axios';
import { useToast } from '../composables/useToast';

const { addToast } = useToast();
const branches = ref([]);
const selectedBranch = ref(null);
const sales = ref([]);
const procurements = ref([]);
const loading = ref(false);
const detailsLoading = ref(false);
const activeTab = ref('sales');

const fetchBranches = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/admin/branches');
    branches.value = res.data.data || [];
  } catch (err) {
    addToast('Failed to load branches', 'error');
  } finally {
    loading.value = false;
  }
};

const fetchBranchDetails = async (branchName) => {
  detailsLoading.value = true;
  selectedBranch.value = branches.value.find(b => b.name === branchName);
  try {
    const [salesRes, procRes] = await Promise.all([
      axios.get(`/sales?branch=${branchName}`),
      axios.get(`/procurements?branch=${branchName}`)
    ]);
    sales.value = salesRes.data.body || [];
    procurements.value = procRes.data.body || [];
  } catch (err) {
    addToast('Failed to load branch details', 'error');
  } finally {
    detailsLoading.value = false;
  }
};

const backToList = () => {
  selectedBranch.value = null;
  sales.value = [];
  procurements.value = [];
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX'
  }).format(amount);
};

onMounted(fetchBranches);
</script>

<template>
  <div class="branch-details-container">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="fw-bold text-primary">
          <i class="bi bi-building"></i> 
          {{ selectedBranch ? selectedBranch.name + ' Details' : 'Active Branches' }}
        </h2>
        <p class="text-muted" v-if="!selectedBranch">Select a branch to view detailed records</p>
        <button v-else class="btn btn-outline-secondary btn-sm" @click="backToList">
          <i class="bi bi-arrow-left"></i> Back to Branches
        </button>
      </div>
    </div>

    <!-- Branch List View -->
    <div v-if="!selectedBranch">
      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2">Loading branches...</p>
      </div>
      <div v-else class="row">
        <div v-for="branch in branches" :key="branch._id" class="col-md-4 mb-4">
          <div class="card branch-card h-100 shadow-sm border-0" @click="fetchBranchDetails(branch.name)">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-3">
                <div class="icon-box bg-light-primary rounded-circle p-3">
                  <i class="bi bi-shop fs-3 text-primary"></i>
                </div>
                <span class="badge bg-success">Active</span>
              </div>
              <h4 class="card-title fw-bold mb-1">{{ branch.name }}</h4>
              <p class="text-muted mb-3"><i class="bi bi-geo-alt"></i> {{ branch.location }}</p>
              <div class="d-flex align-items-center text-primary fw-medium">
                View Details <i class="bi bi-arrow-right ms-2"></i>
              </div>
            </div>
          </div>
        </div>
        <div v-if="branches.length === 0" class="col-12 text-center py-5">
          <p class="text-muted">No active branches found</p>
        </div>
      </div>
    </div>

    <!-- Branch Details View -->
    <div v-else>
      <div v-if="detailsLoading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2">Fetching branch records...</p>
      </div>
      <div v-else>
        <!-- Tabs -->
        <ul class="nav nav-pills mb-4" role="tablist">
          <li class="nav-item">
            <button 
              class="nav-link" 
              :class="{ active: activeTab === 'sales' }" 
              @click="activeTab = 'sales'"
            >
              <i class="bi bi-graph-up-arrow"></i> Sales Records
            </button>
          </li>
          <li class="nav-item">
            <button 
              class="nav-link" 
              :class="{ active: activeTab === 'procurements' }" 
              @click="activeTab = 'procurements'"
            >
              <i class="bi bi-basket"></i> Procurement Records
            </button>
          </li>
        </ul>

        <!-- Sales Table -->
        <div v-if="activeTab === 'sales'" class="card shadow-sm border-0">
          <div class="card-body">
            <h5 class="fw-bold mb-3">Sales History</h5>
            <div class="table-responsive">
              <table class="table table-hover align-middle">
                <thead class="table-light">
                  <tr>
                    <th>Produce</th>
                    <th>Type</th>
                    <th>Tonnage (kgs)</th>
                    <th>Paid (UGX)</th>
                    <th>Buyer</th>
                    <th>Agent</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="sale in sales" :key="sale._id">
                    <td class="fw-medium">{{ sale.produceName }}</td>
                    <td>{{ sale.produceType }}</td>
                    <td>{{ sale.tonnage }} kgs</td>
                    <td class="text-success fw-bold">{{ formatCurrency(sale.amountPaid) }}</td>
                    <td>{{ sale.buyerName }}</td>
                    <td>{{ sale.salesAgentName }}</td>
                    <td>{{ new Date(sale.dateAndTime).toLocaleDateString() }}</td>
                  </tr>
                  <tr v-if="sales.length === 0">
                    <td colspan="7" class="text-center py-4 text-muted">No sales records found for this branch</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Procurements Table -->
        <div v-if="activeTab === 'procurements'" class="card shadow-sm border-0">
          <div class="card-body">
            <h5 class="fw-bold mb-3">Procurement History</h5>
            <div class="table-responsive">
              <table class="table table-hover align-middle">
                <thead class="table-light">
                  <tr>
                    <th>Produce</th>
                    <th>Type</th>
                    <th>Tonnage (kgs)</th>
                    <th>Cost (UGX)</th>
                    <th>Dealer</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="proc in procurements" :key="proc._id">
                    <td class="fw-medium">{{ proc.produceName }}</td>
                    <td>{{ proc.produceType }}</td>
                    <td>{{ proc.tonnage }} kgs</td>
                    <td class="text-danger fw-bold">{{ formatCurrency(proc.cost) }}</td>
                    <td>{{ proc.dealerName }}</td>
                    <td>{{ new Date(proc.dateAndTime).toLocaleDateString() }}</td>
                  </tr>
                  <tr v-if="procurements.length === 0">
                    <td colspan="6" class="text-center py-4 text-muted">No procurement records found for this branch</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.branch-details-container {
  padding: 10px;
}

.branch-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.branch-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
}

.bg-light-primary {
  background-color: rgba(13, 110, 253, 0.1);
}

.icon-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
}

.nav-pills .nav-link {
  color: #6c757d;
  font-weight: 500;
  border-radius: 8px;
  margin-right: 10px;
  padding: 10px 20px;
}

.nav-pills .nav-link.active {
  background-color: #0d6efd;
  color: white;
}

.table th {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.8rem;
  letter-spacing: 0.5px;
}
</style>
