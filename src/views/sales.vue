<script setup>
import { ref, onMounted, reactive, computed, watch } from 'vue';
import axios from '../utils/axios';
import { useToast } from '../composables/useToast';
import { useAuthStore } from '../stores/auth';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import Pagination from '../components/Pagination.vue';

const { addToast } = useToast();
const auth = useAuthStore();
const sales = ref([]);
const loading = ref(false);
const showModal = ref(false);
const editingSale = ref(null);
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
  amountPaid: false,
  buyerName: false,
  salesAgentName: false,
  dateAndTime: false
});
const stock = ref([]);

const confirmData = ref({
  visible: false,
  message: '',
  callback: null
});

const form = reactive({
  produceName: '',
  produceType: '',
  tonnage: '',
  amountPaid: '',
  unitPrice: '',
  buyerName: '',
  salesAgentName: auth.user?.username || '',
  dateAndTime: '',
  branch: auth.user?.branch || ''
});

const showInvalid = (err, field) => !!err && (submitted.value || touched[field]);
const nameAlphaNum = (v) => /^[A-Za-z0-9 ]+$/.test(String(v || '').trim());
const lettersOnly = (v) => /^[A-Za-z ]+$/.test(String(v || '').trim());

const produceNameError = computed(() => {
  const v = String(form.produceName || '').trim();
  if (!v) return 'Produce name required';
  if (!nameAlphaNum(v)) return 'Alphanumeric only';
  return '';
});
const produceTypeError = computed(() => {
  const v = String(form.produceType || '').trim();
  if (!v) return 'Produce type required';
  if (!lettersOnly(v)) return 'Letters only';
  if (v.length < 2) return 'At least 2 characters';
  return '';
});
const tonnageError = computed(() => {
  const v = String(form.tonage ?? form.tonnage ?? '').trim();
  if (!v) return 'Tonnage required';
  if (isNaN(Number(v)) || Number(v) <= 0) return 'Numeric required';
  if (v.length < 3) return 'At least 3 digits';
  return '';
});
const amountPaidError = computed(() => {
  const v = String(form.amountPaid ?? '').trim();
  if (!v) return 'Amount paid required';
  if (isNaN(Number(v)) || Number(v) <= 0) return 'Numeric required';
  if (v.length < 5) return 'At least 5 digits';
  return '';
});
const buyerNameError = computed(() => {
  const v = String(form.buyerName || '').trim();
  if (!v) return 'Buyer name required';
  if (!nameAlphaNum(v)) return 'Alphanumeric only';
  if (v.length < 2) return 'At least 2 characters';
  return '';
});
const agentNameError = computed(() => {
  const v = String(form.salesAgentName || '').trim();
  if (!v) return 'Agent name required';
  if (!nameAlphaNum(v)) return 'Alphanumeric only';
  if (v.length < 2) return 'At least 2 characters';
  return '';
});
const dateError = computed(() => {
  const v = String(form.dateAndTime || '').trim();
  if (!v) return 'Date and time required';
  return '';
});

const fetchSales = async (page = 1) => {
  loading.value = true;
  try {
    const params = {
      page,
      limit: meta.value.limit,
      ...filters
    };
    const res = await axios.get('/sales', { params });
    sales.value = res.data.body || [];
    if (res.data.meta) {
      meta.value = res.data.meta;
    }
  } catch (err) {
    addToast('Failed to load sales', 'error');
  } finally {
    loading.value = false;
  }
};

const handlePageChange = (page) => {
  fetchSales(page);
};

const applyFilters = () => {
  fetchSales(1);
};

const clearFilters = () => {
  filters.search = '';
  filters.produceType = '';
  filters.startDate = '';
  filters.endDate = '';
  fetchSales(1);
};

const fetchStock = async () => {
  try {
    const res = await axios.get('/stock');
    stock.value = res.data.body || [];
  } catch (err) {}
};
const branchStock = computed(() =>
  (stock.value || []).filter(s => (!auth.user?.branch || s.branch === auth.user.branch))
);
const availableProducts = computed(() =>
  branchStock.value.filter(s => Number(s.tonnage) > 0)
);
const openCreateModal = () => {
  editingSale.value = null;
  Object.assign(form, {
    produceName: '',
    produceType: '',
    tonnage: '',
    amountPaid: '',
    unitPrice: '',
    buyerName: '',
    salesAgentName: auth.user?.username || '',
    dateAndTime: '',
    branch: auth.user?.branch || ''
  });
  showModal.value = true;
};

const openEditModal = (sale) => {
  editingSale.value = sale;
  Object.assign(form, {
    produceName: sale.produceName,
    produceType: sale.produceType,
    tonnage: sale.tonnage,
    amountPaid: sale.amountPaid,
    unitPrice: '',
    buyerName: sale.buyerName,
    salesAgentName: sale.salesAgentName,
    dateAndTime: sale.dateAndTime.split('T')[0],
    branch: sale.branch
  });
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingSale.value = null;
};

const submitForm = async () => {
  submitted.value = true;
  const hasError = [
    produceNameError.value,
    produceTypeError.value,
    tonnageError.value,
    amountPaidError.value,
    buyerNameError.value,
    agentNameError.value,
    dateError.value
  ].some(Boolean);
  if (hasError) return;

  const selected = branchStock.value.find(
    p => p.produceName === form.produceName && p.produceType === form.produceType
  );
  if (!selected || Number(selected.tonnage) < Number(form.tonnage)) {
    addToast('Out of stock — manager notified', 'error');
    return;
  }
  try {
    if (editingSale.value) {
      await axios.patch(`/sales/${editingSale.value._id}`, form);
      addToast('Sale updated', 'success');
    } else {
      await axios.post('/sales', form);
      addToast('Sale recorded', 'success');
    }
    fetchSales();
    closeModal();
  } catch (err) {
    addToast(err.response?.data?.message || 'Operation failed', 'error');
  }
};

const deleteSale = async (id) => {
  confirmData.value = {
    visible: true,
    message: 'Delete this sale? This will restock items.',
    callback: async () => {
      try {
        await axios.delete(`/sales/${id}`);
        addToast('Sale deleted', 'success');
        fetchSales();
      } catch (err) {
        addToast('Failed to delete sale', 'error');
      }
    }
  };
};

onMounted(fetchSales);
onMounted(fetchStock);

const runConfirm = async () => {
  if (confirmData.value.callback) await confirmData.value.callback();
  confirmData.value.visible = false;
};

watch(() => form.produceName, (name) => {
  touched.produceName = true;
  const match = availableProducts.value.find(p => p.produceName === name);
  if (match) {
    form.produceType = match.produceType || form.produceType;
    form.unitPrice = match.sellingPrice || '';
    if (form.tonnage) {
      form.amountPaid = String(Number(form.unitPrice || 0) * Number(form.tonnage || 0));
    }
  }
});
watch(() => form.tonnage, (t) => {
  touched.tonnage = true;
  if (auth.user?.role !== 'manager') {
    form.amountPaid = String(Number(form.unitPrice || 0) * Number(t || 0));
  }
});
</script>

<template>
  <div class="sales-management">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold text-primary"><i class="bi bi-graph-up-arrow"></i> Sales Management</h2>
      <button class="btn btn-primary shadow-sm" @click="openCreateModal">
        <i class="bi bi-plus-lg"></i> Record New Sale
      </button>
    </div>

    <!-- Filters -->
    <div class="card shadow-sm border-0 mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label small text-muted">Search Produce</label>
            <input v-model="filters.search" type="text" class="form-control form-control-sm" placeholder="Search..." @input="applyFilters">
          </div>
          <div class="col-md-2">
            <label class="form-label small text-muted">Produce Type</label>
            <select v-model="filters.produceType" class="form-select form-select-sm" @change="applyFilters">
              <option value="">All Types</option>
              <option value="Cerial">Cerial</option>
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
        
        <div class="card-footer bg-white border-0 py-3">
          <Pagination 
            :current-page="meta.currentPage" 
            :total-pages="meta.totalPages" 
            :total-items="meta.totalItems"
            @update:page="handlePageChange"
          />
        </div>
      </div>
    </div>

    <div v-if="loading" class="text-center">
      <div class="spinner-border" role="status"><span class="visually-hidden">Loading...</span></div>
    </div>

    <div v-else class="table-responsive">
      <table class="table table-striped">
        <thead>
          <tr>
            <th>Produce</th>
            <th>Type</th>
            <th>Tonnage (kgs)</th>
            <th>Paid (UGX)</th>
            <th>Buyer</th>
            <th>Agent</th>
            <th>Date</th>
            <th>Branch</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="sale in sales" :key="sale._id">
            <td>{{ sale.produceName }}</td>
            <td>{{ sale.produceType }}</td>
            <td>{{ sale.tonnage }} kgs</td>
            <td>{{ sale.amountPaid }} UGX</td>
            <td>{{ sale.buyerName }}</td>
            <td>{{ sale.salesAgentName }}</td>
            <td>{{ new Date(sale.dateAndTime).toLocaleDateString() }}</td>
            <td>{{ sale.branch }}</td>
            <td>
              <button class="btn btn-sm btn-outline-primary me-2" @click="openEditModal(sale)">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="deleteSale(sale._id)">
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="modal fade" :class="{ 'show d-block': showModal }" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingSale ? 'Edit Sale' : 'New Sale' }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Produce Name</label>
                  <select v-model="form.produceName" @change="touched.produceName = true" class="form-select" :class="{ 'is-invalid': showInvalid(produceNameError, 'produceName') }">
                    <option value="">Select produce</option>
                    <option v-for="p in availableProducts" :key="p._id" :value="p.produceName">
                      {{ p.produceName }} ({{ p.tonnage }} kgs available)
                    </option>
                  </select>
                  <div v-if="showInvalid(produceNameError, 'produceName')" class="invalid-feedback">{{ produceNameError }}</div>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Produce Type</label>
                  <input v-model="form.produceType" @input="touched.produceType = true" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(produceTypeError, 'produceType') }" />
                  <div v-if="showInvalid(produceTypeError, 'produceType')" class="invalid-feedback">{{ produceTypeError }}</div>
                </div>
              </div>
              <div class="row">
                <div class="col-md-4 mb-3">
                  <label class="form-label">Tonnage (kgs)</label>
                  <input v-model.number="form.tonnage" @input="touched.tonnage = true" type="number" class="form-control" :class="{ 'is-invalid': showInvalid(tonnageError, 'tonnage') }" min="1" />
                  <div v-if="showInvalid(tonnageError, 'tonnage')" class="invalid-feedback">{{ tonnageError }}</div>
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Unit Price (UGX)</label>
                  <input v-model="form.unitPrice" type="number" class="form-control" :readonly="auth.user?.role !== 'manager'" />
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Amount Paid (UGX)</label>
                  <input v-model="form.amountPaid" @input="touched.amountPaid = true" type="number" class="form-control" :class="{ 'is-invalid': showInvalid(amountPaidError, 'amountPaid') }" min="10000" :readonly="auth.user?.role !== 'manager'" />
                  <div v-if="showInvalid(amountPaidError, 'amountPaid')" class="invalid-feedback">{{ amountPaidError }}</div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Branch</label>
                <input v-model="form.branch" type="text" class="form-control" disabled />
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Buyer Name</label>
                  <input v-model="form.buyerName" @input="touched.buyerName = true" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(buyerNameError, 'buyerName') }" />
                  <div v-if="showInvalid(buyerNameError, 'buyerName')" class="invalid-feedback">{{ buyerNameError }}</div>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Agent Name</label>
                  <input v-model="form.salesAgentName" @input="touched.salesAgentName = true" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(agentNameError, 'salesAgentName') }" disabled />
                  <div v-if="showInvalid(agentNameError, 'salesAgentName')" class="invalid-feedback">{{ agentNameError }}</div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Date & Time</label>
                <input v-model="form.dateAndTime" @input="touched.dateAndTime = true" type="datetime-local" class="form-control" :class="{ 'is-invalid': showInvalid(dateError, 'dateAndTime') }" />
                <div v-if="showInvalid(dateError, 'dateAndTime')" class="invalid-feedback">{{ dateError }}</div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="submitForm">
              {{ editingSale ? 'Update' : 'Create' }}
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
.sales-management {
  padding: 20px;
}
</style>
