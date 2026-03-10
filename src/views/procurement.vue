<script setup>
import { ref, onMounted, reactive, computed } from 'vue';
import axios from '../utils/axios';
import { useToast } from '../composables/useToast';
import { useAuthStore } from '../stores/auth';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import Pagination from '../components/Pagination.vue';

const { addToast } = useToast();
const auth = useAuthStore();
const procurements = ref([]);
const loading = ref(false);
const showModal = ref(false);
const editingProcurement = ref(null);
const submitted = ref(false);
const meta = ref({
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  limit: 10
});

const filters = reactive({
  search: '',
  produceType: '',
  startDate: '',
  endDate: ''
});

const touched = reactive({
  produceName: false,
  produceType: false,
  tonnage: false,
  cost: false,
  dealerName: false,
  contact: false,
  sellingPrice: false,
  dateAndTime: false,
  branch: false
});

const confirmData = ref({
  visible: false,
  message: '',
  callback: null
});

const form = reactive({
  produceName: '',
  produceType: '',
  tonnage: '',
  cost: '',
  dealerName: '',
  contact: '',
  sellingPrice: '',
  dateAndTime: '',
  branch: ''
});

function setTouched(field) {
  touched[field] = true;
}

function showInvalid(errorVal, field) {
  return (!!errorVal) && (submitted.value || touched[field]);
}

const produceNameError = computed(() => {
  const v = String(form.produceName || '').trim();
  if (!v) return 'Produce name required';
  if (!/^[A-Za-z0-9 ]+$/.test(v)) return 'Use letters and numbers only';
  return '';
});

const produceTypeError = computed(() => {
  const v = String(form.produceType || '').trim();
  if (!v) return 'Produce type required';
  if (!/^[A-Za-z ]+$/.test(v)) return 'Letters only';
  if (v.length < 2) return 'At least 2 characters';
  return '';
});

const tonnageError = computed(() => {
  const n = form.tonnage;
  if (n === '' || n === null || n === undefined) return 'Tonnage required';
  if (isNaN(Number(n)) || Number(n) <= 0) return 'Numeric value required';
  if (String(n).length < 3) return 'At least 3 digits';
  return '';
});

const costError = computed(() => {
  const n = form.cost;
  if (n === '' || n === null || n === undefined) return 'Cost required';
  if (isNaN(Number(n)) || Number(n) <= 0) return 'Numeric value required';
  if (String(n).length < 5) return 'At least 5 digits';
  return '';
});

const sellingPriceError = computed(() => {
  const n = form.sellingPrice;
  if (n === '' || n === null || n === undefined) return 'Selling price required';
  if (isNaN(Number(n)) || Number(n) <= 0) return 'Numeric value required';
  return '';
});

const dealerNameError = computed(() => {
  const v = String(form.dealerName || '').trim();
  if (!v) return 'Dealer name required';
  if (v.length < 2) return 'At least 2 characters';
  if (!/^[A-Za-z0-9 ]+$/.test(v)) return 'Use letters and numbers only';
  return '';
});

const contactError = computed(() => {
  const v = String(form.contact || '').trim();
  if (!v) return 'Contact required';
  if (!/^(\+2567\d{8}|07\d{8})$/.test(v)) return 'Enter a valid UG phone (07xxxxxxxx or +2567xxxxxxxx)';
  return '';
});

const dateTimeError = computed(() => {
  const v = String(form.dateAndTime || '').trim();
  if (!v) return 'Date and time required';
  return '';
});

const branchError = computed(() => {
  const v = String(form.branch || '').trim();
  if (!v) return 'Branch required';
  return '';
});

const fetchProcurements = async (page = 1) => {
  loading.value = true;
  try {
    const params = {
      page,
      limit: meta.value.limit,
      ...filters
    };
    const response = await axios.get('/procurements', { params });
    procurements.value = response.data.body || response.data.data || [];
    if (response.data.meta) {
      meta.value = response.data.meta;
    }
  } catch (error) {
    addToast('Failed to fetch procurements', 'error');
  } finally {
    loading.value = false;
  }
};

const handlePageChange = (page) => {
  fetchProcurements(page);
};

const applyFilters = () => {
  fetchProcurements(1);
};

const clearFilters = () => {
  filters.search = '';
  filters.produceType = '';
  filters.startDate = '';
  filters.endDate = '';
  fetchProcurements(1);
};

const openCreateModal = () => {
  if (!auth.isBranchManager) return;
  editingProcurement.value = null;
  Object.assign(form, {
    produceName: '',
    produceType: '',
    tonnage: '',
    cost: '',
    dealerName: '',
    contact: '',
    sellingPrice: '',
    dateAndTime: '',
    branch: auth.user?.branch || ''
  });
  showModal.value = true;
};

const openEditModal = (procurement) => {
  if (!auth.isBranchManager) return;
  editingProcurement.value = procurement;
  Object.assign(form, {
    produceName: procurement.produceName,
    produceType: procurement.produceType,
    tonnage: procurement.tonnage,
    cost: procurement.cost,
    dealerName: procurement.dealerName,
    contact: procurement.contact,
    sellingPrice: procurement.sellingPrice,
    dateAndTime: procurement.dateAndTime.split('T')[0], // format for input
    branch: procurement.branch
  });
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingProcurement.value = null;
};

const submitForm = async () => {
  submitted.value = true;
  const hasError = [
    produceNameError.value,
    produceTypeError.value,
    tonnageError.value,
    costError.value,
    dealerNameError.value,
    contactError.value,
    sellingPriceError.value,
    dateTimeError.value,
    branchError.value
  ].some(Boolean);
  if (hasError) return;
  try {
    if (editingProcurement.value) {
      await axios.put(`/procurements/${editingProcurement.value._id}`, form);
      addToast('Procurement updated successfully', 'success');
    } else {
      await axios.post('/procurements', form);
      addToast('Procurement created successfully', 'success');
    }
    closeModal();
    fetchProcurements();
  } catch (error) {
    addToast(error.response?.data?.message || 'Operation failed', 'error');
  }
};

const deleteProcurement = async (procurementId) => {
  if (!auth.isBranchManager) return;
  confirmData.value = {
    visible: true,
    message: 'Are you sure you want to delete this procurement?',
    callback: async () => {
      try {
        await axios.delete(`/procurements/${procurementId}`);
        addToast('Procurement deleted successfully', 'success');
        fetchProcurements();
      } catch (error) {
        addToast('Failed to delete procurement', 'error');
      }
    }
  };
};

onMounted(() => {
  fetchProcurements();
});

const runConfirm = async () => {
  if (confirmData.value.callback) {
    await confirmData.value.callback();
  }
  confirmData.value.visible = false;
};

</script>

<template>
  <div class="procurement-management">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold text-primary"><i class="bi bi-basket"></i> Procurement Management</h2>
      <button v-if="auth.isBranchManager" class="btn btn-primary shadow-sm" @click="openCreateModal">
        <i class="bi bi-plus-lg"></i> Record New Procurement
      </button>
    </div>

    <!-- Filters -->
    <div class="card shadow-sm border-0 mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label small text-muted">Search Produce/Dealer</label>
            <input v-model="filters.search" type="text" class="form-control form-control-sm" placeholder="Search..." @input="applyFilters">
          </div>
          <div class="col-md-2">
            <label class="form-label small text-muted">Produce Type</label>
            <select v-model="filters.produceType" class="form-select form-select-sm" @change="applyFilters">
              <option value="">All Types</option>
              <option value="Cereals">Cereals</option>
              <option value="Legumes">Legumes</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label small text-muted">Start Date</label>
            <input v-model="filters.startDate" type="date" class="form-control form-control-sm" @change="applyFilters">
          </div>
          <div class="col-md-2">
            <label class="form-label small text-muted">End Date</label>
            <input v-model="filters.endDate" type="date" class="form-control form-control-sm" @change="applyFilters">
          </div>
          <div class="col-md-3 d-flex align-items-end gap-2">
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
                <th>Produce Name</th>
                <th>Produce Type</th>
                <th>Tonnage (kgs)</th>
                <th>Cost (UGX)</th>
                <th>Dealer Name</th>
                <th>Contact</th>
                <th>Selling Price (UGX)</th>
                <th>Date</th>
                <th v-if="auth.isBranchManager">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="procurements.length === 0">
                <td colspan="9" class="text-center py-4 text-muted">No procurements found</td>
              </tr>
              <tr v-for="procurement in procurements" :key="procurement._id">
                <td>{{ procurement.produceName }}</td>
                <td>{{ procurement.produceType }}</td>
                <td>
                  {{ procurement.tonnage }} kgs
                  <span v-if="Number(procurement.tonnage) < 1000" class="badge bg-warning ms-2">Low</span>
                </td>
                <td>{{ procurement.cost }} UGX</td>
                <td>{{ procurement.dealerName }}</td>
                <td>{{ procurement.contact }}</td>
                <td>{{ procurement.sellingPrice }} UGX</td>
                <td>{{ new Date(procurement.dateAndTime).toLocaleDateString() }}</td>
                <td v-if="auth.isBranchManager">
                  <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-primary" @click="openEditModal(procurement)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" @click="deleteProcurement(procurement._id)">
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
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingProcurement ? 'Edit Procurement' : 'Add Procurement' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Produce Name</label>
                  <input v-model="form.produceName" @input="setTouched('produceName')" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(produceNameError, 'produceName') }" />
                  <div v-if="showInvalid(produceNameError, 'produceName')" class="invalid-feedback">{{ produceNameError }}</div>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Produce Type</label>
                  <input v-model="form.produceType" @input="setTouched('produceType')" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(produceTypeError, 'produceType') }" />
                  <div v-if="showInvalid(produceTypeError, 'produceType')" class="invalid-feedback">{{ produceTypeError }}</div>
                </div>
              </div>
              <div class="row">
                <div class="col-md-4 mb-3">
                  <label class="form-label">Tonnage (kgs)</label>
                  <input v-model.number="form.tonnage" @input="setTouched('tonnage')" type="number" class="form-control" :class="{ 'is-invalid': showInvalid(tonnageError, 'tonnage') }" />
                  <div v-if="showInvalid(tonnageError, 'tonnage')" class="invalid-feedback">{{ tonnageError }}</div>
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Cost (UGX)</label>
                  <input v-model.number="form.cost" @input="setTouched('cost')" type="number" step="0.01" class="form-control" :class="{ 'is-invalid': showInvalid(costError, 'cost') }" />
                  <div v-if="showInvalid(costError, 'cost')" class="invalid-feedback">{{ costError }}</div>
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Selling Price (UGX)</label>
                  <input v-model.number="form.sellingPrice" @input="setTouched('sellingPrice')" type="number" step="0.01" class="form-control" :class="{ 'is-invalid': showInvalid(sellingPriceError, 'sellingPrice') }" />
                  <div v-if="showInvalid(sellingPriceError, 'sellingPrice')" class="invalid-feedback">{{ sellingPriceError }}</div>
                </div>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Dealer Name</label>
                  <input v-model="form.dealerName" @input="setTouched('dealerName')" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(dealerNameError, 'dealerName') }" />
                  <div v-if="showInvalid(dealerNameError, 'dealerName')" class="invalid-feedback">{{ dealerNameError }}</div>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Contact</label>
                  <input v-model="form.contact" @input="setTouched('contact')" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(contactError, 'contact') }" />
                  <div v-if="showInvalid(contactError, 'contact')" class="invalid-feedback">{{ contactError }}</div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Date and Time</label>
                <input v-model="form.dateAndTime" @input="setTouched('dateAndTime')" type="datetime-local" class="form-control" :class="{ 'is-invalid': showInvalid(dateTimeError, 'dateAndTime') }" />
                <div v-if="showInvalid(dateTimeError, 'dateAndTime')" class="invalid-feedback">{{ dateTimeError }}</div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="submitForm">
              {{ editingProcurement ? 'Update' : 'Create' }}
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
.procurement-management {
  padding: 20px;
}
</style>
