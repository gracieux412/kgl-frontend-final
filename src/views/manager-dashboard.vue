<template>
  <div class="manager-dashboard">
    <h2 class="mb-4">Manager Dashboard</h2>

    <div class="row">
      <div class="col-md-4 mb-4">
        <div class="card text-white bg-info">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h5 class="card-title">Total Procurements</h5>
                <h2 class="mb-0">{{ procurementCount }}</h2>
              </div>
              <i class="bi bi-basket fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-4 mb-4">
        <div class="card text-white bg-success">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h5 class="card-title">Total Sales</h5>
                <h2 class="mb-0">{{ salesCount }}</h2>
              </div>
              <i class="bi bi-graph-up-arrow fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-4 mb-4">
        <div class="card text-white bg-warning">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h5 class="card-title">Outstanding Credits</h5>
                <h2 class="mb-0">{{ creditCount }}</h2>
              </div>
              <i class="bi bi-credit-card fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-4 mb-4">
        <div class="card text-white bg-danger">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h5 class="card-title">Pending Credit Requests</h5>
                <h2 class="mb-0">{{ creditRequestCount }}</h2>
              </div>
              <i class="bi bi-inbox fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-4 mb-4">
        <div class="card text-white bg-warning">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h5 class="card-title">Stock Items</h5>
                <h2 class="mb-0">{{ stockCount }}</h2>
              </div>
              <i class="bi bi-box-seam fs-1"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5>Quick Actions</h5>
          </div>
          <div class="card-body">
            <div class="d-flex gap-3">
              <router-link to="/dashboard/procurement" class="btn btn-outline-primary">
                <i class="bi bi-basket"></i> Manage Procurements
              </router-link>
              <router-link to="/dashboard/sales" class="btn btn-outline-success">
                <i class="bi bi-graph-up-arrow"></i> Manage Sales
              </router-link>
              <router-link to="/dashboard/stock" class="btn btn-outline-info">
                <i class="bi bi-box-seam"></i> View Stock
              </router-link>
              <router-link to="/dashboard/credit-requests" class="btn btn-outline-warning">
                <i class="bi bi-inbox"></i> Credit Requests
              </router-link>
              <router-link to="/dashboard/report" class="btn btn-outline-secondary">
                <i class="bi bi-file-earmark-text"></i> Reports
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from '../utils/axios';
import { useToast } from '../composables/useToast';

const { addToast } = useToast();
const procurementCount = ref(0);
const salesCount = ref(0);
const stockCount = ref(0);
const creditCount = ref(0);
const creditRequestCount = ref(0);

const fetchStats = async () => {
  try {
    const [procRes, salesRes, stockRes, creditRes, creditReqRes] = await Promise.all([
      axios.get('/admin/stats/procurements/count'),
      axios.get('/admin/stats/sales/count'),
      axios.get('/admin/stats/stock/count'),
      axios.get('/admin/stats/credits/count'),
      axios.get('/admin/stats/credit-requests/count')
    ]);
    procurementCount.value = procRes.data.data.count;
    salesCount.value = salesRes.data.data.count;
    stockCount.value = stockRes.data.data.count;
    creditCount.value = creditRes.data.data.count;
    creditRequestCount.value = creditReqRes.data.data.count;
  } catch (error) {
    console.error('Error fetching stats:', error);
    addToast('Failed to load dashboard statistics', 'error');
  }
};

onMounted(() => {
  fetchStats();
});
</script>

<style scoped>
.manager-dashboard {
  max-width: 1200px;
  margin: 0 auto;
}
</style>