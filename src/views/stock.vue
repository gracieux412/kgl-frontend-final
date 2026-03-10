<script setup>
import { ref, onMounted, reactive } from 'vue';
import axios from '../utils/axios';
import { useToast } from '../composables/useToast';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import { useAuthStore } from '../stores/auth';
import Pagination from '../components/Pagination.vue';

const { addToast } = useToast();
const stocks = ref([]);
const loading = ref(false);
const showModal = ref(false);
const editingItem = ref(null);
const auth = useAuthStore();
const meta = ref({
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  limit: 10
});

const filters = reactive({
  search: '',
  produceType: '',
  branch: ''
});

const form = reactive({
  produceName: '',
  produceType: '',
  branch: auth.user?.branch || '',
  tonnage: '',
  sellingPrice: ''
});

const confirmData = ref({
  visible: false,
  message: '',
  callback: null
});

const fetchStocks = async (page = 1) => {
  loading.value = true;
  try {
    const params = {
      page,
      limit: meta.value.limit,
      ...filters
    };
    const res = await axios.get('/stock', { params });
    stocks.value = res.data.body || [];
    if (res.data.meta) {
      meta.value = res.data.meta;
    }
  } catch (err) {
    addToast('Failed to load stock', 'error');
  } finally {
    loading.value = false;
  }
};

const handlePageChange = (page) => {
  fetchStocks(page);
};

const applyFilters = () => {
  fetchStocks(1);
};

const clearFilters = () => {
  filters.search = '';
  filters.produceType = '';
  filters.branch = '';
  fetchStocks(1);
};

const openCreateModal = () => {
  editingItem.value = null;
  Object.assign(form, {
    produceName: '',
    produceType: '',
    branch: auth.user?.branch || '',
    tonnage: '',
    sellingPrice: ''
  });
  showModal.value = true;
};

const openEditModal = (item) => {
  editingItem.value = item;
  Object.assign(form, {
    produceName: item.produceName,
    produceType: item.produceType,
    branch: item.branch,
    tonnage: item.tonnage,
    sellingPrice: item.sellingPrice
  });
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingItem.value = null;
};

const submitForm = async () => {
  try {
    if (editingItem.value) {
      await axios.patch(/stock/, form);
      addToast('Stock updated', 'success');
    } else {
      await axios.post('/stock', form);
      addToast('Stock item added', 'success');
    }
    fetchStocks();
    closeModal();
  } catch (err) {
    addToast(err.response?.data?.message || 'Operation failed', 'error');
  }
};

const deleteItem = async (id) => {
  confirmData.value = {
    visible: true,
    message: 'Remove this stock item?',
    callback: async () => {
      try {
        await axios.delete(`/stock/${id}`);
        addToast('Item removed', 'success');
        fetchStocks();
      } catch (err) {
        addToast('Failed to remove item', 'error');
      }
    }
  };
};

onMounted(fetchStocks);

const runConfirm = async () => {
  if (confirmData.value.callback) await confirmData.value.callback();
  confirmData.value.visible = false;
};

</script>

<template>
  <div class="stock-management">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold text-primary"><i class="bi bi-box-seam-fill"></i> Stock Management</h2>
      <button class="btn btn-primary shadow-sm" @click="openCreateModal">
        <i class="bi bi-plus-lg"></i> Add New Stock Item
      </button>
    </div>

    <!-- Filters -->
    <div class="card shadow-sm border-0 mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label small text-muted">Search Produce</label>
            <input v-model="filters.search" type="text" class="form-control form-control-sm" placeholder="Search..." @input="applyFilters">
          </div>
          <div class="col-md-3">
            <label class="form-label small text-muted">Produce Type</label>
            <select v-model="filters.produceType" class="form-select form-select-sm" @change="applyFilters">
              <option value="">All Types</option>
              <option value="Cerial">Cerial</option>
              <option value="Legumes">Legumes</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label small text-muted">Branch</label>
            <select v-model="filters.branch" class="form-select form-select-sm" @change="applyFilters">
              <option value="">All Branches</option>
              <option value="Maganjo">Maganjo</option>
              <option value="Matugga">Matugga</option>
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
                <th>Produce</th>
                <th>Type</th>
                <th>Branch</th>
                <th>Tonnage (kgs)</th>
                <th>Selling Price (UGX)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="stocks.length === 0">
                <td colspan="6" class="text-center py-4 text-muted">No stock items found</td>
              </tr>
              <tr v-for="item in stocks" :key="item._id">
                <td class="fw-medium">{{ item.produceName }}</td>
                <td>{{ item.produceType }}</td>
                <td><span class="badge bg-secondary opacity-75">{{ item.branch }}</span></td>
                <td>
                  {{ item.tonnage }} kgs
                  <span v-if="item.tonnage < 1000" class="badge bg-warning ms-2">Low</span>
                </td>
                <td class="fw-bold">{{ item.sellingPrice }} UGX</td>
                <td>
                  <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-primary" @click="openEditModal(item)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" @click="deleteItem(item._id)">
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

    <div class="modal fade" :class="{ 'show d-block': showModal }" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingItem ? 'Edit Item' : 'New Item' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label class="form-label">Produce Name</label>
                <input v-model="form.produceName" type="text" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Produce Type</label>
                <input v-model="form.produceType" type="text" class="form-control" required />
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Branch</label>
                  <input v-model="form.branch" type="text" class="form-control" required disabled />
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Tonnage</label>
                  <input v-model.number="form.tonnage" type="number" class="form-control" required min="0" />
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Selling Price</label>
                <input v-model.number="form.sellingPrice" type="number" class="form-control" required min="0" />
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="submitForm">
              {{ editingItem ? 'Update' : 'Create' }}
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
      :title="'Confirm'"
      :message="confirmData.message"
      confirmText="Yes"
      cancelText="No"
      @confirm="runConfirm"
    />
  </div>
</template>

<style scoped>
.stock-management {
  padding: 20px;
}
</style>
