<script setup>
import { reactive, ref, computed } from 'vue';
import axios from '../utils/axios';
import { useAuthStore } from '../stores/auth';
import { useToast } from '../composables/useToast';

const auth = useAuthStore();
const { addToast } = useToast();

const form = reactive({
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: ''
});

const submitted = ref(false);

const currentError = computed(() => {
  if (!form.currentPassword.trim()) return 'Current password required';
  return '';
});
const newError = computed(() => {
  const v = form.newPassword.trim();
  if (!v) return 'New password required';
  if (v.length < 8) return 'At least 8 characters';
  if (v === form.currentPassword.trim()) return 'New password must differ';
  return '';
});
const confirmError = computed(() => {
  if (form.confirmNewPassword.trim() !== form.newPassword.trim()) return 'Passwords do not match';
  return '';
});

async function changePassword() {
  submitted.value = true;
  if (currentError.value || newError.value || confirmError.value) return;
  try {
    const payload = {
      currentPassword: form.currentPassword,
      newPassword: form.newPassword
    };
    const res = await axios.patch('/me/password', payload);
    if (!(res.status >= 200 && res.status < 300)) {
      throw new Error(res.data?.message || 'Failed to change password');
    }
    addToast('Password changed successfully', 'success');
    form.currentPassword = '';
    form.newPassword = '';
    form.confirmNewPassword = '';
    submitted.value = false;
  } catch (err) {
    addToast(err.response?.data?.message || err.message || 'Failed to change password', 'error');
  }
}
</script>

<template>
  <div class="profile-page">
    <h2 class="mb-4">Profile</h2>

    <div class="row">
      <div class="col-md-6 mb-4">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Account Info</h5>
          </div>
          <div class="card-body">
            <div class="mb-2"><strong>Username:</strong> {{ auth.user?.username || '—' }}</div>
            <div class="mb-2"><strong>Email:</strong> {{ auth.user?.email || '—' }}</div>
            <div class="mb-2"><strong>Role:</strong> {{ auth.user?.role || '—' }}</div>
            <div class="mb-2" v-if="auth.user?.role !== 'director'">
              <strong>Branch:</strong> {{ auth.user?.branch || '—' }}
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-6 mb-4">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Change Password</h5>
          </div>
          <div class="card-body">
            <form @submit.prevent="changePassword">
              <div class="mb-3">
                <label class="form-label">Current Password</label>
                <input
                  v-model="form.currentPassword"
                  type="password"
                  class="form-control"
                  :class="{ 'is-invalid': submitted && currentError }"
                />
                <div v-if="submitted && currentError" class="invalid-feedback">{{ currentError }}</div>
              </div>
              <div class="mb-3">
                <label class="form-label">New Password</label>
                <input
                  v-model="form.newPassword"
                  type="password"
                  class="form-control"
                  :class="{ 'is-invalid': submitted && newError }"
                />
                <div v-if="submitted && newError" class="invalid-feedback">{{ newError }}</div>
              </div>
              <div class="mb-3">
                <label class="form-label">Confirm New Password</label>
                <input
                  v-model="form.confirmNewPassword"
                  type="password"
                  class="form-control"
                  :class="{ 'is-invalid': submitted && confirmError }"
                />
                <div v-if="submitted && confirmError" class="invalid-feedback">{{ confirmError }}</div>
              </div>
              <button type="submit" class="btn btn-primary">Update Password</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
  </template>

<style scoped>
.profile-page {
  padding: 20px;
}
</style>
