<script setup>
import { ref, onMounted, reactive } from 'vue';
import axios from '../../utils/axios';
import { useToast } from '../../composables/useToast';
import ConfirmDialog from '../../components/ConfirmDialog.vue';
import { useAdminStatsStore } from '../../stores/adminStats';
import Pagination from '../../components/Pagination.vue';

const { addToast } = useToast();
const users = ref([]);
const loading = ref(false);
const showModal = ref(false);
const editingUser = ref(null);
const meta = ref({
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  limit: 10
});

const filters = reactive({
  search: '',
  role: '',
  branch: ''
});

const confirmData = ref({
  visible: false,
  message: '',
  callback: null
});

const form = reactive({
  username: '',
  email: '',
  password: '',
  role: 'sale-agent',
  branch: ''
});

const branches = ['Maganjo', 'Matugga'];

const fetchUsers = async (page = 1) => {
  loading.value = true;
  try {
    const params = {
      page,
      limit: meta.value.limit,
      ...filters
    };
    const response = await axios.get('/users', { params }); // Using the general /users endpoint which I updated with pagination
    users.value = response.data.body || [];
    if (response.data.meta) {
      meta.value = response.data.meta;
    }
  } catch (error) {
    addToast('Failed to fetch users', 'error');
  } finally {
    loading.value = false;
  }
};

const handlePageChange = (page) => {
  fetchUsers(page);
};

const applyFilters = () => {
  fetchUsers(1);
};

const clearFilters = () => {
  filters.search = '';
  filters.role = '';
  filters.branch = '';
  fetchUsers(1);
};

const openCreateModal = () => {
  editingUser.value = null;
  Object.assign(form, {
    username: '',
    email: '',
    password: '',
    role: 'sale-agent',
    branch: ''
  });
  showModal.value = true;
};

const openEditModal = (user) => {
  editingUser.value = user;
  Object.assign(form, {
    username: user.username,
    email: user.email,
    password: '',
    role: user.role,
    branch: user.branch || ''
  });
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingUser.value = null;
};

const submitForm = async () => {
  try {
    const stats = useAdminStatsStore();
    if (editingUser.value) {
      await axios.put(`/admin/users/${editingUser.value._id}`, {
        username: form.username,
        email: form.email,
        role: form.role,
        branch: form.role === 'director' ? undefined : form.branch
      });
      addToast('User updated successfully', 'success');
    } else {
      await axios.post('/admin/users', form);
      addToast('User created successfully', 'success');
    }
    closeModal();
    fetchUsers();
    stats.fetchStats();
  } catch (error) {
    addToast(error.response?.data?.message || 'Operation failed', 'error');
  }
};

const deleteUser = async (userId) => {
  confirmData.value = {
    visible: true,
    message: 'Are you sure you want to delete this user?',
    callback: async () => {
      try {
        await axios.delete(`/admin/users/${userId}`);
        addToast('User deleted successfully', 'success');
        fetchUsers();
        const stats = useAdminStatsStore();
        stats.fetchStats();
      } catch (error) {
        addToast('Failed to delete user', 'error');
      }
    }
  };
};

onMounted(() => {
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
  <div class="admin-users">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold text-primary"><i class="bi bi-people-fill"></i> User Management</h2>
      <button class="btn btn-primary shadow-sm" @click="openCreateModal">
        <i class="bi bi-plus-lg"></i> Add New User
      </button>
    </div>

    <!-- Filters -->
    <div class="card shadow-sm border-0 mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label small text-muted">Search Username/Email</label>
            <input v-model="filters.search" type="text" class="form-control form-control-sm" placeholder="Search..." @input="applyFilters">
          </div>
          <div class="col-md-3">
            <label class="form-label small text-muted">Role</label>
            <select v-model="filters.role" class="form-select form-select-sm" @change="applyFilters">
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="director">Director</option>
              <option value="manager">Manager</option>
              <option value="sale-agent">Sales Agent</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label small text-muted">Branch</label>
            <select v-model="filters.branch" class="form-select form-select-sm" @change="applyFilters">
              <option value="">All Branches</option>
              <option v-for="b in branches" :key="b" :value="b">{{ b }}</option>
            </select>
          </div>
          <div class="col-md-2 d-flex align-items-end gap-2">
            <button class="btn btn-outline-secondary btn-sm w-100" @click="clearFilters">
              <i class="bi bi-x-circle"></i> Clear
            </button>
          </div>
        </div>
      </div>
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
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Branch</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="users.length === 0">
                <td colspan="5" class="text-center py-4 text-muted">No users found</td>
              </tr>
              <tr v-for="user in users" :key="user._id">
                <td class="fw-medium">{{ user.username }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="badge" :class="{
                    'bg-danger': user.role === 'admin',
                    'bg-warning': user.role === 'director',
                    'bg-info': user.role === 'manager',
                    'bg-success': user.role === 'sale-agent'
                  }">
                    {{ user.role }}
                  </span>
                </td>
                <td>{{ user.branch || 'N/A' }}</td>
                <td>
                  <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-primary" @click="openEditModal(user)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button
                      class="btn btn-sm btn-outline-danger"
                      @click="deleteUser(user._id)"
                      :disabled="user.role === 'admin'"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <div class="card-footer bg-white border-0 py-3">
        <Pagination 
          :current-page="meta.currentPage" 
          :total-pages="meta.totalPages" 
          :total-items="meta.totalItems"
          @update:page="handlePageChange"
        />
      </div>
    </div>

    <!-- Modal -->
    <div class="modal fade" :class="{ 'show d-block': showModal }" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingUser ? 'Edit User' : 'Add User' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label class="form-label">Username</label>
                <input v-model="form.username" type="text" class="form-control" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Email</label>
                <input v-model="form.email" type="email" class="form-control" required>
              </div>
              <div class="mb-3" v-if="!editingUser">
                <label class="form-label">Password</label>
                <input v-model="form.password" type="password" class="form-control" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Role</label>
                <select v-model="form.role" class="form-select" required>
                  <option value="director">Director</option>
                  <option value="manager">Manager</option>
                  <option value="sale-agent">Sales Agent</option>
                </select>
              </div>
              <div class="mb-3" v-if="form.role !== 'director'">
                <label class="form-label">Branch</label>
                <select v-model="form.branch" class="form-select" required>
                  <option v-for="branch in branches" :key="branch" :value="branch">{{ branch }}</option>
                </select>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="submitForm">
              {{ editingUser ? 'Update' : 'Create' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showModal" class="modal-backdrop fade show" @click="closeModal"></div>
  </div>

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
</template>

<style scoped>
.admin-users {
  padding: 20px;
}

.badge {
  text-transform: capitalize;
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
