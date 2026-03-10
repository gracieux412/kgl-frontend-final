<script setup>
import { computed } from 'vue';
import axios from '../utils/axios';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();

const message = computed(() => {
  if (auth.isDirector) {
    return 'Director can download aggregated reports.';
  } else if (auth.isBranchManager) {
    return `Branch manager reports for ${auth.branch} branch.`;
  } else if (auth.isSalesAgent) {
    return 'Sales agents do not have access to reports.';
  }
  return '';
});

// export utility functions
const exportData = async (type) => {
  try {
    const urlMap = {
      procurements: '/procurements',
      sales: '/sales',
      stock: '/stock',
      credits: '/credits'
    };
    const res = await axios.get(urlMap[type]);
    const data = res.data.body;
    if (!data || !data.length) {
      alert('No data to export');
      return;
    }
    const csv = convertToCSV(data);
    downloadCSV(csv, `${type}.csv`);
  } catch (err) {
    console.error(err);
    alert('Failed to export data');
  }
};

const convertToCSV = (arr) => {
  const keys = Object.keys(arr[0]);
  const rows = arr.map(o => keys.map(k => '"' + (o[k] || '') + '"').join(','));
  return keys.join(',') + '\n' + rows.join('\n');
};

const downloadCSV = (csv, filename) => {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
</script>

<template>
  <div>
    <h2>Reports</h2>
    <p>{{ message }}</p>
    <div v-if="auth.isDirector || auth.isBranchManager" class="mt-4">
      <h5>Export Data</h5>
      <div class="d-flex flex-wrap gap-2">
        <button class="btn btn-outline-primary" @click="exportData('procurements')">Procurements</button>
        <button class="btn btn-outline-success" @click="exportData('sales')">Sales</button>
        <button class="btn btn-outline-info" @click="exportData('credits')">Credit Sales</button>
        <button class="btn btn-outline-secondary" @click="exportData('stock')">Stock</button>
      </div>
    </div>
  </div>
</template>