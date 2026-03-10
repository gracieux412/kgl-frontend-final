<script setup>
import { ref, computed } from "vue"
import { useRouter } from "vue-router"
import { useAuthStore } from '../stores/auth';
import ConfirmDialog from '../components/ConfirmDialog.vue';

const router = useRouter()
const isCollapsed = ref(false)
const auth = useAuthStore();

function toggleSidebar() {
  isCollapsed.value = !isCollapsed.value
}

// controls which links should appear based on role
const links = computed(() => {
  const arr = [];
  if (auth.isDirector) {
    arr.push({ to: '/dashboard/director-dashboard', icon: 'bi bi-speedometer2', text: 'Dashboard' });
    arr.push({ to: '/dashboard/branch-details', icon: 'bi bi-building', text: 'Branch Details' });
    
  }
  if (auth.isBranchManager) {
    arr.push({ to: '/dashboard/manager-dashboard', icon: 'bi bi-speedometer2', text: 'Dashboard' });
    arr.push({ to: '/dashboard/procurement', icon: 'bi bi-basket', text: 'Procurements' });
    arr.push({ to: '/dashboard/sales', icon: 'bi bi-graph-up-arrow', text: 'Sales' });
    arr.push({ to: '/dashboard/credit-sales', icon: 'bi bi-credit-card', text: 'Credit Sales' });
    arr.push({ to: '/dashboard/stock', icon: 'bi bi-box-seam-fill', text: 'Stock' });
    arr.push({ to: '/dashboard/report', icon: 'bi bi-file-earmark-text', text: 'Reports' });
  }
  if (auth.isSalesAgent) {
    arr.push({ to: '/dashboard/procurement', icon: 'bi bi-basket', text: 'Procurements' });
    arr.push({ to: '/dashboard/sales', icon: 'bi bi-graph-up-arrow', text: 'Sales' });
    arr.push({ to: '/dashboard/credit-sales', icon: 'bi bi-credit-card', text: 'Credit Sales' });
  }
  if (auth.user?.role === 'admin') {
    arr.push({ to: '/dashboard/admin', icon: 'bi bi-speedometer2', text: 'Dashboard' });
    arr.push({ to: '/dashboard/admin/users', icon: 'bi bi-people-fill', text: 'Users' });
    arr.push({ to: '/dashboard/admin/branches', icon: 'bi bi-building', text: 'Branches' });
    arr.push({ to: '/dashboard/admin/logs', icon: 'bi bi-journal-text', text: 'Logs' });
  }
  return arr;
});

function handleLogout() {
  // Show confirmation dialog
  const modal = document.getElementById('logoutModal');
  if (modal) {
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
  }
}

function confirmLogout() {
  auth.logout();
  router.push('/');
}
</script>

<template>
  <div class="dashboard-wrapper">

    <!-- SIDEBAR -->
    <div :class="['sidebar', { collapsed: isCollapsed }]">
      <h4 class="sidebar-title">
        {{ auth.user?.role?.toUpperCase() }} Panel
        <span v-if="auth.user?.role !== 'director' && auth.user?.role !== 'admin' && auth.branch">
          — {{ auth.branch }}
        </span>
      </h4>

      <div v-for="link in links" :key="link.to">
        <router-link :to="link.to" class="sidebar-link">
          <i :class="link.icon"></i> <span>{{ link.text }}</span>
        </router-link>
      </div>

      <hr class="text-secondary">

      <a href="#" @click.prevent="handleLogout" class="sidebar-link text-danger">
        <i class="bi bi-box-arrow-left"></i> <span>Logout</span>
      </a>
    </div>

    <!-- MAIN AREA -->
    <div class="main-content">

      <!-- HEADER -->
      <header class="topbar d-flex justify-content-between align-items-center px-4">
        <button class="btn btn-light" @click="toggleSidebar">
          <i class="bi bi-list"></i>
        </button>

        <div class="d-flex align-items-center gap-3">
          <span class="fw-bold">
            Welcome, {{ auth.user?.username || auth.user?.email }}
            <small class="text-muted">({{ auth.user?.role }})</small>
          </span>
          <router-link to="/dashboard/profile" class="btn btn-outline-primary">
            <i class="bi bi-person-circle"></i> Profile
          </router-link>
        </div>
      </header>

      <!-- PAGE CONTENT -->
      <div class="content-area p-4">
        <router-view />
      </div>

      <!-- FOOTER -->
      <footer class="footer text-center py-3">
        © 2026 KARIBU GROCERY LIMITED — All Rights Reserved
      </footer>

    </div>

    <!-- Logout Confirmation Dialog -->
    <ConfirmDialog
      modalId="logoutModal"
      :autoShow="false"
      title="Confirm Logout"
      message="Are you sure you want to logout?"
      confirmText="Logout"
      cancelText="Cancel"
      @confirm="confirmLogout"
    />
  </div>
</template>

<style scoped>
.dashboard-wrapper {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* SIDEBAR */
.sidebar {
  width: 250px;
  background: #1e293b;
  color: white;
  display: flex;
  flex-direction: column;
  padding: 20px;
  transition: all 0.3s ease;
}

.sidebar.collapsed {
  width: 64px;
}

.sidebar-title {
  margin-bottom: 30px;
  font-weight: bold;
}

.sidebar-link {
  color: #cbd5e1;
  text-decoration: none;
  padding: 10px;
  border-radius: 6px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: 0.2s;
}

.sidebar-link:hover {
  background: #334155;
  color: white;
}

.sidebar.collapsed .sidebar-title {
  display: none;
}
.sidebar.collapsed .sidebar-link {
  justify-content: center;
}
.sidebar.collapsed .sidebar-link span {
  display: none;
}
.sidebar-link i {
  font-size: 18px;
}

@media (max-width: 992px) {
  .dashboard-wrapper {
    flex-direction: column;
  }
  .sidebar {
    width: 100%;
    flex-direction: row;
    align-items: center;
    gap: 8px;
    padding: 10px;
    overflow-x: auto;
  }
  .sidebar-title {
    display: none;
  }
  .main-content {
    width: 100%;
  }
}

/* MAIN AREA */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* HEADER */
.topbar {
  height: 60px;
  background: white;
  border-bottom: 1px solid #eee;
}

/* CONTENT */
.content-area {
  flex: 1;
  background: #f8fafc;
  overflow-y: auto;
}

/* FOOTER */
.footer {
  background: white;
  border-top: 1px solid #eee;
  font-size: 14px;
}
</style>
