<script setup>
import { ref, onMounted, reactive } from 'vue';
import axios from '../../utils/axios';
import { useToast } from '../../composables/useToast';
import ConfirmDialog from '../../components/ConfirmDialog.vue';
import { useAdminStatsStore } from '../../stores/adminStats';

const { addToast } = useToast();
const branches = ref([]);
const users = ref([]);
const loading = ref(false);
const showModal = ref(false);
const editingBranch = ref(null);

const confirmData = ref({
  visible: false,
  message: '',
  callback: null
});

const form = reactive({
  name: '',
  location: '',
  manager: ''
});

const fetchBranches = async () => {
  loading.value = true;
  try {
    const response = await axios.get('/admin/branches');
    branches.value = response.data.data;
  } catch (error) {
    addToast('Failed to fetch branches', 'error');
  } finally {
    loading.value = false;
  }
};

const fetchUsers = async () => {
  try {
    const response = await axios.get('/admin/users');
    users.value = response.data.data.filter(user => user.role === 'manager');
  } catch (error) {
    console.error('Failed to fetch users');
  }
};

const openCreateModal = () => {
  editingBranch.value = null;
  Object.assign(form, {
    name: '',
    location: '',
    manager: ''
  });
  showModal.value = true;
};

const openEditModal = (branch) => {
  editingBranch.value = branch;
  Object.assign(form, {
    name: branch.name,
    location: branch.location,
    manager: branch.manager?._id || ''
  });
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingBranch.value = null;
};

const submitForm = async () => {
  try {
    const stats = useAdminStatsStore();
    if (editingBranch.value) {
      await axios.put(`/admin/branches/${editingBranch.value._id}`, form);
      addToast('Branch updated successfully', 'success');
    } else {
      await axios.post('/admin/branches', form);
      addToast('Branch created successfully', 'success');
    }
    closeModal();
    fetchBranches();
    stats.fetchStats();
  } catch (error) {
    addToast(error.response?.data?.message || 'Operation failed', 'error');
  }
};

const deleteBranch = async (branchId) => {
  confirmData.value = {
    visible: true,
    message: 'Are you sure you want to delete this branch?',
    callback: async () => {
      try {
        await axios.delete(`/admin/branches/${branchId}`);
        addToast('Branch deleted successfully', 'success');
        fetchBranches();
        const stats = useAdminStatsStore();
        stats.fetchStats();
      } catch (error) {
        addToast('Failed to delete branch', 'error');
      }
    }
  };
};

onMounted(() => {
  fetchBranches();
  fetchUsers();
});

const runConfirm = async () => {
  if (confirmData.value.callback) {
    await confirmData.value.callback();
  }
  confirmData.value.visible = false;
};

</script>

<template>
  <div class="admin-branches">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2>Branch Management</h2>
        <small class="text-muted">Total branches: {{ branches.length }}</small>
      </div>
      <button class="btn btn-primary" @click="openCreateModal">
        <i class="bi bi-plus-circle"></i> Add Branch
      </button>
    </div>

    <div v-if="loading" class="text-center">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else class="table-responsive">
      <table class="table table-striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Location</th>
            <th>Manager</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="branch in branches" :key="branch._id">
            <td>{{ branch.name }}</td>
            <td>{{ branch.location }}</td>
            <td>{{ branch.manager?.username || 'Not assigned' }}</td>
            <td>{{ new Date(branch.createdAt).toLocaleDateString() }}</td>
            <td>
              <button class="btn btn-sm btn-outline-primary me-2" @click="openEditModal(branch)">
                <i class="bi bi-pencil"></i> Edit
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="deleteBranch(branch._id)">
                <i class="bi bi-trash"></i> Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <div class="modal fade" :class="{ 'show d-block': showModal }" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingBranch ? 'Edit Branch' : 'Add Branch' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label class="form-label">Branch Name</label>
                <input v-model="form.name" type="text" class="form-control" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Location</label>
                <input v-model="form.location" type="text" class="form-control" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Manager (Optional)</label>
                <select v-model="form.manager" class="form-select">
                  <option value="">No manager assigned</option>
                  <option v-for="user in users" :key="user._id" :value="user._id">
                    {{ user.username }} ({{ user.branch }})
                  </option>
                </select>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="submitForm">
              {{ editingBranch ? 'Update' : 'Create' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showModal" class="modal-backdrop fade show" @click="closeModal"></div>

  <ConfirmDialog
    modalId="confirmDialog"
    :autoShow="true"
    v-if="confirmData.visible"
    :title="'Please Confirm'"
    :message="confirmData.message"
    confirmText="Yes"
    cancelText="No"
    @confirm="runConfirm"
  />
  </div>
</template>

<style scoped>
.admin-branches {
  padding: 20px;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1040;
}

.modal {
  z-index: 1050;
}
</style>
