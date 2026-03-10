<template>
  <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1055;">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      :data-toast-id="toast.id"
      :class="['toast align-items-center text-white border-0', getToastClass(toast.type)]"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      data-bs-autohide="true"
      data-bs-delay="3000"
    >
      <div class="d-flex">
        <div class="toast-body">{{ toast.message }}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" @click="removeToast(toast.id)"></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useToast } from '../composables/useToast';
import { watch, nextTick } from 'vue';

const { toasts, removeToast } = useToast();

const getToastClass = (type) => {
  switch (type) {
    case 'success': return 'bg-success';
    case 'error': return 'bg-danger';
    case 'warning': return 'bg-warning';
    default: return 'bg-info';
  }
};

// Watch for new toasts by length change and initialize display
watch(() => toasts.value.length, async (len, oldLen) => {
  if (len > oldLen) {
    await nextTick();
    const newToast = toasts.value[toasts.value.length - 1];
    const toastEl = document.querySelector(`[data-toast-id="${newToast.id}"]`);
    if (!toastEl) return;
    const bs = window.bootstrap;
    if (bs && bs.Toast) {
      const bsToast = new bs.Toast(toastEl, { autohide: true, delay: 3000 });
      bsToast.show();
      toastEl.addEventListener('hidden.bs.toast', () => {
        removeToast(newToast.id);
      }, { once: true });
    } else {
      toastEl.classList.add('show');
      setTimeout(() => {
        toastEl.classList.remove('show');
        removeToast(newToast.id);
      }, 3000);
    }
  }
});
</script>

<style scoped>
.toast-container {
  z-index: 1055;
}
</style>
