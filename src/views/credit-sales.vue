<script setup>
import { ref, onMounted, reactive, computed, watch } from 'vue';
import axios from '../utils/axios';
import { useToast } from '../composables/useToast';
import { useAuthStore } from '../stores/auth';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import Pagination from '../components/Pagination.vue';

const { addToast } = useToast();
const auth = useAuthStore();
const credits = ref([]);
const loading = ref(false);
const showModal = ref(false);
const editingCredit = ref(null);
const submitted = ref(false);
const stock = ref([]);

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
  buyerName: false,
  nin: false,
  location: false,
  contacts: false,
  amountDue: false,
  salesAgentName: false,
  dueDate: false,
  produceName: false,
  produceType: false,
  tonnage: false,
  dispatchDate: false
});

const confirmData = ref({
  visible: false,
  message: '',
  callback: null
});

const form = reactive({
  buyerName: '',
  nin: '',
  location: '',
  contacts: '',
  amountDue: '',
  salesAgentName: auth.user?.username || '',
  dueDate: '',
  produceName: '',
  produceType: '',
  tonnage: '',
  dispatchDate: '',
  branch: auth.user?.branch || ''
});

// Validation rules
const isAlphaNum = (v) => /^[A-Za-z0-9 ]+$/.test(String(v || '').trim());
const isNIN = (v) => /^[A-Z]{2}[0-9]{8}[A-Z]{2}[0-9]{1}[A-Z]{1}$/.test(String(v || '').toUpperCase().trim());
const isPhone = (v) => /^(0|\+256)[7-9][0-9]{8}$/.test(String(v || '').trim());

const buyerNameError = computed(() => {
  const v = form.buyerName.trim();
  if (!v) return 'Buyer name is required';
  if (v.length < 2) return 'At least 2 characters';
  if (!isAlphaNum(v)) return 'Alpha-numeric only';
  return '';
});

const ninError = computed(() => {
  const v = form.nin.toUpperCase().trim();
  if (!v) return 'NIN is required';
  if (v.length !== 14) return 'NIN must be 14 characters';
  if (!isNIN(v)) return 'Invalid NIN format (e.g. CM12345678AB1C)';
  return '';
});

const locationError = computed(() => {
  const v = form.location.trim();
  if (!v) return 'Location is required';
  if (v.length < 2) return 'At least 2 characters';
  if (!isAlphaNum(v)) return 'Alpha-numeric only';
  return '';
});

const contactsError = computed(() => {
  const v = form.contacts.trim();
  if (!v) return 'Contacts are required';
  if (!isPhone(v)) return 'Invalid phone format (e.g. 077... or +256...)';
  return '';
});

const amountDueError = computed(() => {
  const v = String(form.amountDue).trim();
  if (!v) return 'Amount due is required';
  if (v.length < 5) return 'At least 5 digits (UGX)';
  if (isNaN(Number(v)) || Number(v) <= 0) return 'Must be a positive number';
  return '';
});

const agentNameError = computed(() => {
  const v = form.salesAgentName.trim();
  if (!v) return 'Agent name is required';
  if (v.length < 2) return 'At least 2 characters';
  if (!isAlphaNum(v)) return 'Alpha-numeric only';
  return '';
});

const produceNameError = computed(() => {
  const v = form.produceName.trim();
  if (!v) return 'Produce name is required';
  if (v.length < 2) return 'At least 2 characters';
  if (!isAlphaNum(v)) return 'Alpha-numeric only';
  return '';
});

const tonnageError = computed(() => {
  const v = form.tonnage;
  if (!v) return 'Tonnage is required';
  if (isNaN(Number(v)) || Number(v) <= 0) return 'Must be a positive number';
  return '';
});

const dueDateError = computed(() => !form.dueDate ? 'Due date is required' : '');
const dispatchDateError = computed(() => !form.dispatchDate ? 'Dispatch date is required' : '');
const produceTypeError = computed(() => !form.produceType ? 'Produce type is required' : '');

const showInvalid = (err, field) => !!err && (submitted.value || touched[field]);

const fetchStocks = async () => {
  try {
    const res = await axios.get('/stock', { params: { limit: 100 } });
    stock.value = res.data.body || [];
  } catch {}
};

// Automatic calculation of amount due
watch([() => form.produceName, () => form.produceType, () => form.tonnage], () => {
  if (form.produceName && form.produceType && form.tonnage) {
    const item = stock.value.find(s => 
      s.produceName.toLowerCase() === form.produceName.toLowerCase() && 
      s.produceType.toLowerCase() === form.produceType.toLowerCase() &&
      s.branch === form.branch
    );
    if (item && item.sellingPrice) {
      form.amountDue = item.sellingPrice * form.tonnage;
    }
  }
});

const fetchCredits = async (page = 1) => {
  loading.value = true;
  try {
    const params = {
      page,
      limit: meta.value.limit,
      ...filters
    };
    const res = await axios.get('/credits', { params });
    credits.value = res.data.body || [];
    if (res.data.meta) {
      meta.value = res.data.meta;
    }
  } catch (err) {
    addToast('Failed to load credit sales', 'error');
  } finally {
    loading.value = false;
  }
};

const handlePageChange = (page) => {
  fetchCredits(page);
};

const applyFilters = () => {
  fetchCredits(1);
};

const clearFilters = () => {
  filters.search = '';
  filters.produceType = '';
  filters.startDate = '';
  filters.endDate = '';
  fetchCredits(1);
};

const openCreateModal = () => {
  editingCredit.value = null;
  submitted.value = false;
  Object.keys(touched).forEach(k => touched[k] = false);
  Object.assign(form, {
    buyerName: '',
    nin: '',
    location: '',
    contacts: '',
    amountDue: '',
    salesAgentName: auth.user?.username || '',
    dueDate: '',
    produceName: '',
    produceType: '',
    tonnage: '',
    dispatchDate: '',
    branch: auth.user?.branch || ''
  });
  showModal.value = true;
};

const openEditModal = (c) => {
  editingCredit.value = c;
  submitted.value = false;
  Object.keys(touched).forEach(k => touched[k] = false);
  Object.assign(form, {
    buyerName: c.buyerName,
    nin: c.nin,
    location: c.location,
    contacts: c.contacts,
    amountDue: c.amountDue,
    salesAgentName: c.salesAgentName,
    dueDate: c.dueDate.split('T')[0],
    produceName: c.produceName,
    produceType: c.produceType,
    tonnage: c.tonnage,
    dispatchDate: c.dispatchDate.split('T')[0],
    branch: c.branch
  });
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingCredit.value = null;
};

const submitForm = async () => {
  submitted.value = true;
  const hasErrors = buyerNameError.value || ninError.value || locationError.value || 
                    contactsError.value || amountDueError.value || agentNameError.value || 
                    dueDateError.value || produceNameError.value || produceTypeError.value || 
                    tonnageError.value || dispatchDateError.value;
  
  if (hasErrors) {
    addToast('Please correct the errors before submitting', 'error');
    return;
  }

  try {
    if (editingCredit.value) {
      await axios.patch(`/credits/${editingCredit.value._id}`, form);
      addToast('Credit sale updated', 'success');
    } else {
      await axios.post('/credits', form);
      addToast('Credit sale recorded', 'success');
    }
    fetchCredits();
    closeModal();
  } catch (err) {
    addToast(err.response?.data?.message || 'Operation failed', 'error');
  }
};

const deleteCredit = async (id) => {
  console.log('Initiating delete for credit ID:', id);
  confirmData.value = {
    visible: true,
    message: 'Delete this credit record? This cannot be undone.',
    callback: async () => {
      try {
        const response = await axios.delete(`/credits/${id}`);
        console.log('Delete response:', response.data);
        addToast('Record deleted', 'success');
        fetchCredits();
      } catch (err) {
        console.error('Delete error:', err.response || err);
        addToast(err.response?.data?.message || 'Failed to delete record', 'error');
      }
    }
  };
};

onMounted(() => {
  fetchCredits();
  fetchStocks();
});

const runConfirm = async () => {
  console.log('Confirm dialog: Yes clicked');
  if (confirmData.value.callback) {
    await confirmData.value.callback();
  }
  confirmData.value.visible = false;
};
</script>

<template>
  <div class="credit-sales-management">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold text-primary"><i class="bi bi-credit-card"></i> Credit Sales</h2>
      <button class="btn btn-primary shadow-sm" @click="openCreateModal">
        <i class="bi bi-plus-lg"></i> Record New Credit Sale
      </button>
    </div>

    <!-- Filters -->
    <div class="card shadow-sm border-0 mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label small text-muted">Search Buyer</label>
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
                <th>Buyer</th>
                <th>NIN</th>
                <th>Contacts</th>
                <th>Amount Due</th>
                <th>Agent</th>
                <th>Due Date</th>
                <th>Produce</th>
                <th>Tonnage</th>
                <th>Branch</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="credits.length === 0">
                <td colspan="10" class="text-center py-4 text-muted">No credit sales found</td>
              </tr>
              <tr v-for="c in credits" :key="c._id">
                <td>{{ c.buyerName }}</td>
                <td>{{ c.nin }}</td>
                <td>{{ c.contacts }}</td>
                <td class="text-danger fw-bold">{{ c.amountDue }} UGX</td>
                <td>{{ c.salesAgentName }}</td>
                <td>{{ new Date(c.dueDate).toLocaleDateString() }}</td>
                <td>{{ c.produceName }} ({{ c.produceType }})</td>
                <td>{{ c.tonnage }} kgs</td>
                <td><span class="badge bg-secondary opacity-75">{{ c.branch }}</span></td>
                <td>
                  <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-primary" @click="openEditModal(c)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" @click="deleteCredit(c._id)">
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

    <!-- modal similar pattern -->
    <div class="modal fade" :class="{ 'show d-block': showModal }" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingCredit ? 'Edit' : 'New' }} Credit Sale</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Buyer Name</label>
                  <input v-model="form.buyerName" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(buyerNameError, 'buyerName') }" @blur="touched.buyerName = true" />
                  <div class="invalid-feedback">{{ buyerNameError }}</div>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">NIN</label>
                  <input v-model="form.nin" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(ninError, 'nin') }" @blur="touched.nin = true" />
                  <div class="invalid-feedback">{{ ninError }}</div>
                </div>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Location</label>
                  <input v-model="form.location" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(locationError, 'location') }" @blur="touched.location = true" />
                  <div class="invalid-feedback">{{ locationError }}</div>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Contacts</label>
                  <input v-model="form.contacts" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(contactsError, 'contacts') }" @blur="touched.contacts = true" />
                  <div class="invalid-feedback">{{ contactsError }}</div>
                </div>
              </div>
              <div class="row">
                <div class="col-md-4 mb-3">
                  <label class="form-label">Amount Due (UGX)</label>
                  <input v-model.number="form.amountDue" type="number" class="form-control bg-light" :class="{ 'is-invalid': showInvalid(amountDueError, 'amountDue') }" @blur="touched.amountDue = true" />
                  <div class="invalid-feedback">{{ amountDueError }}</div>
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Sales Agent Name</label>
                  <input v-model="form.salesAgentName" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(agentNameError, 'salesAgentName') }" @blur="touched.salesAgentName = true" />
                  <div class="invalid-feedback">{{ agentNameError }}</div>
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Due Date</label>
                  <input v-model="form.dueDate" type="date" class="form-control" :class="{ 'is-invalid': showInvalid(dueDateError, 'dueDate') }" @blur="touched.dueDate = true" />
                  <div class="invalid-feedback">{{ dueDateError }}</div>
                </div>
              </div>
              <div class="row">
                <div class="col-md-4 mb-3">
                  <label class="form-label">Branch</label>
                  <select v-model="form.branch" class="form-select" disabled>
                    <option value="Maganjo">Maganjo</option>
                    <option value="Matugga">Matugga</option>
                  </select>
                </div>
              </div>
              <hr />
              <div class="row">
                <div class="col-md-4 mb-3">
                  <label class="form-label">Produce Name</label>
                  <input v-model="form.produceName" type="text" class="form-control" :class="{ 'is-invalid': showInvalid(produceNameError, 'produceName') }" @blur="touched.produceName = true" />
                  <div class="invalid-feedback">{{ produceNameError }}</div>
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Produce Type</label>
                  <select v-model="form.produceType" class="form-select" :class="{ 'is-invalid': showInvalid(produceTypeError, 'produceType') }" @blur="touched.produceType = true">
                    <option value="">Select Type</option>
                    <option value="Cerial">Cerial</option>
                    <option value="Legumes">Legumes</option>
                  </select>
                  <div class="invalid-feedback">{{ produceTypeError }}</div>
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Tonnage (kgs)</label>
                  <input v-model.number="form.tonnage" type="number" class="form-control" :class="{ 'is-invalid': showInvalid(tonnageError, 'tonnage') }" @blur="touched.tonnage = true" />
                  <div class="invalid-feedback">{{ tonnageError }}</div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Dispatch Date</label>
                <input v-model="form.dispatchDate" type="date" class="form-control" :class="{ 'is-invalid': showInvalid(dispatchDateError, 'dispatchDate') }" @blur="touched.dispatchDate = true" />
                <div class="invalid-feedback">{{ dispatchDateError }}</div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="submitForm">
              {{ editingCredit ? 'Update' : 'Create' }}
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
.credit-sales-management {
  padding: 20px;
}
</style>
