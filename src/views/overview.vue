
<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useAuthStore } from '../stores/auth';
import axios from '../utils/axios';

const auth = useAuthStore();

const totals = ref({
  totalSales: 0,
  totalCredits: 0
});

async function fetchTotals() {
  if (auth.isSalesAgent) {
    try {
      const { data } = await axios.get('/reports/overview/agent');
      totals.value = data.body;
    } catch (error) {
      console.error('Error fetching agent totals:', error);
    }
  }
}

onMounted(fetchTotals);

watch(() => auth.isSalesAgent, (isAgent) => {
  if (isAgent) {
    fetchTotals();
  }
});

const message = computed(() => {
  if (auth.isDirector) {
    return 'Director overview showing aggregated totals for both branches.';
  } else if (auth.isBranchManager) {
    return `Manager overview for branch ${auth.branch}.`;
  } else if (auth.isSalesAgent) {
    return `Sales agent dashboard for branch ${auth.branch}.`;
  }
  return '';
});
</script>

<template>
  <div>
    <h2>Overview</h2>
    <p>{{ message }}</p>

    <div v-if="auth.isSalesAgent" class="row">
      <div class="col-md-6">
        <div class="card custom-card">
          <div class="card-body">
            <h5 class="card-title">Total Sales</h5>
            <p class="card-text">{{ totals.totalSales }} (UGX)</p>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card custom-card">
          <div class="card-body">
            <h5 class="card-title">Total Credit Sales</h5>
            <p class="card-text">{{ totals.totalCredits }} (UGX)</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-card {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 0.25rem;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  margin-bottom: 1rem;
}

.custom-card .card-body {
  padding: 1.25rem;
}

.custom-card .card-title {
  font-size: 1.25rem;
  font-weight: 500;
  margin-bottom: 0.75rem;
}

.custom-card .card-text {
  font-size: 1.5rem;
  font-weight: 700;
}
</style>
