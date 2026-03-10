<script setup>
import { ref, onMounted } from 'vue';
import axios from '../../utils/axios';
import { useToast } from '../../composables/useToast';

const { addToast } = useToast();
const logs = ref([]);
const loading = ref(false);
const pagination = ref({
  page: 1,
  limit: 50,
  total: 0,
  pages: 0
});

const fetchLogs = async (page = 1) => {
  loading.value = true;
  try {
    const response = await axios.get(`/admin/logs?page=${page}&limit=${pagination.value.limit}`);
    logs.value = response.data.data;
    pagination.value = response.data.pagination;
  } catch (error) {
    addToast('Failed to fetch logs', 'error');
  } finally {
    loading.value = false;
  }
};

const changePage = (page) => {
  if (page >= 1 && page <= pagination.value.pages) {
    fetchLogs(page);
  }
};

const deleteLog = async (id) => {
  if (!confirm('Are you sure you want to delete this log entry?')) return;
  try {
    await axios.delete(`/admin/logs/${id}`);
    addToast('Log deleted successfully', 'success');
    fetchLogs(pagination.value.page);
  } catch (error) {
    addToast('Failed to delete log', 'error');
  }
};

const clearLogs = async () => {
  if (!confirm('Are you sure you want to clear ALL logs? This action cannot be undone.')) return;
  try {
    await axios.delete('/admin/logs');
    addToast('All logs cleared successfully', 'success');
    fetchLogs(1);
  } catch (error) {
    addToast('Failed to clear logs', 'error');
  }
};

const getActionBadgeClass = (action) => {
  const classes = {
    'CREATE_USER': 'bg-success',
    'UPDATE_USER': 'bg-primary',
    'DELETE_USER': 'bg-danger',
    'CREATE_BRANCH': 'bg-success',
    'UPDATE_BRANCH': 'bg-primary',
    'DELETE_BRANCH': 'bg-danger'
  };
  return classes[action] || 'bg-secondary';
};

onMounted(() => {
  fetchLogs();
});
</script>

<template>
  <div class="admin-logs">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="fw-bold text-primary"><i class="bi bi-journal-text"></i> Activity Logs</h2>
        <p class="text-muted mb-0">Total: {{ pagination.total }} system records</p>
      </div>
      <button v-if="logs.length > 0" class="btn btn-outline-danger btn-sm" @click="clearLogs">
        <i class="bi bi-trash"></i> Clear All Logs
      </button>
    </div>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
    </div>

    <div v-else class="card shadow-sm border-0">
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="bg-light">
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Details</th>
                <th>IP Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="logs.length === 0">
                <td colspan="6" class="text-center py-4 text-muted">No activity logs found</td>
              </tr>
              <tr v-for="log in logs" :key="log._id">
                <td class="small">{{ new Date(log.timestamp).toLocaleString() }}</td>
                <td>
                  <div class="d-flex align-items-center">
                    <div class="avatar-circle me-2">{{ log.user?.username?.charAt(0).toUpperCase() || '?' }}</div>
                    <div>
                      <div class="fw-bold small">{{ log.user?.username || 'System' }}</div>
                      <div class="text-muted extra-small">{{ log.user?.email || 'N/A' }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="badge rounded-pill" :class="getActionBadgeClass(log.action)">
                    {{ log.action.replace('_', ' ') }}
                  </span>
                </td>
                <td class="small">{{ log.details }}</td>
                <td class="extra-small text-muted">{{ log.ipAddress || 'N/A' }}</td>
                <td>
                  <button class="btn btn-link text-danger p-0" @click="deleteLog(log._id)" title="Delete log">
                    <i class="bi bi-x-circle"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <nav v-if="pagination.pages > 1" class="mt-4">
      <ul class="pagination justify-content-center">
        <li class="page-item" :class="{ disabled: pagination.page <= 1 }">
          <a class="page-link" href="#" @click.prevent="changePage(pagination.page - 1)">Previous</a>
        </li>
        <li
          v-for="page in pagination.pages"
          :key="page"
          class="page-item"
          :class="{ active: page === pagination.page }"
        >
          <a class="page-link" href="#" @click.prevent="changePage(page)">{{ page }}</a>
        </li>
        <li class="page-item" :class="{ disabled: pagination.page >= pagination.pages }">
          <a class="page-link" href="#" @click.prevent="changePage(pagination.page + 1)">Next</a>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
.admin-logs {
  padding: 20px;
}

.badge {
  text-transform: capitalize;
  font-weight: 500;
  padding: 6px 12px;
}

.avatar-circle {
  width: 32px;
  height: 32px;
  background-color: #e9ecef;
  color: #495057;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.8rem;
}

.extra-small {
  font-size: 0.7rem;
}

.page-link {
  color: #1a73e8;
}

.page-link:hover {
  color: #1557b0;
}

.page-item.active .page-link {
  background-color: #1a73e8;
  border-color: #1a73e8;
}
</style>