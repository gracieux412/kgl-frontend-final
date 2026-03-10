<template>
  <div class="admin-dashboard">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2>Admin Dashboard</h2>
      <button class="btn btn-sm btn-outline-secondary" @click="fetchStats">
        <i class="bi bi-arrow-clockwise"></i> Refresh
      </button>
    </div>

    <div class="row">
      <div class="col-md-6 mb-4">
        <div class="card text-white bg-primary">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h5 class="card-title">Total Users</h5>
                <h2 class="mb-0">{{ stats.userCount }}</h2>
              </div>
              <i class="bi bi-people-fill fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-6 mb-4">
        <div class="card text-white bg-success">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h5 class="card-title">Active Branches</h5>
                <h2 class="mb-0">{{ stats.branchCount }}</h2>
              </div>
              <i class="bi bi-building fs-1"></i>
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
              <router-link to="/dashboard/admin/users" class="btn btn-outline-primary">
                <i class="bi bi-people-fill"></i> Manage Users
              </router-link>
              <router-link to="/dashboard/admin/branches" class="btn btn-outline-success">
                <i class="bi bi-building"></i> Manage Branches
              </router-link>
              <router-link to="/dashboard/admin/logs" class="btn btn-outline-info">
                <i class="bi bi-journal-text"></i> View Logs
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useAdminStatsStore } from '../../stores/adminStats';
import { useToast } from '../../composables/useToast';

const stats = useAdminStatsStore();
const { addToast } = useToast();

const fetchStats = async () => {
  try {
    await stats.fetchStats();
  } catch (error) {
    console.error('Error fetching stats:', error);
    addToast('Failed to load statistics', 'error');
  }
};

onMounted(() => {
  fetchStats();
});
</script>

<style scoped>
.admin-dashboard {
  max-width: 1200px;
  margin: 0 auto;
}
</style>