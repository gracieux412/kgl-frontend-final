<template>
  <teleport to="body">
    <div class="modal fade" :id="modalId" tabindex="-1" aria-labelledby="confirmModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="confirmModalLabel">{{ title }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <p>{{ message }}</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">{{ cancelText }}</button>
            <button type="button" class="btn btn-danger" @click="confirmAction">{{ confirmText }}</button>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';

export default {
  name: 'ConfirmDialog',
  props: {
    modalId: {
      type: String,
      default: 'confirmModal'
    },
    autoShow: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: 'Confirm Action'
    },
    message: {
      type: String,
      default: 'Are you sure you want to proceed?'
    },
    confirmText: {
      type: String,
      default: 'Confirm'
    },
    cancelText: {
      type: String,
      default: 'Cancel'
    }
  },
  emits: ['confirm'],
  setup(props, { emit }) {
    onMounted(() => {
      const modal = document.getElementById(props.modalId);
      if (modal && props.autoShow) {
        const bs = window.bootstrap;
        if (bs && bs.Modal) {
          const instance = bs.Modal.getInstance(modal) || new bs.Modal(modal);
          instance.show();
        } else {
          modal.classList.add('show');
          modal.setAttribute('aria-hidden', 'false');
          modal.style.display = 'block';
          document.body.classList.add('modal-open');
          const backdrop = document.createElement('div');
          backdrop.className = 'modal-backdrop fade show';
          document.body.appendChild(backdrop);
        }
      }
    });

    onUnmounted(() => {
      const backdrops = document.querySelectorAll('.modal-backdrop');
      backdrops.forEach(b => b.remove());
      document.body.classList.remove('modal-open');
    });

    const confirmAction = () => {
      emit('confirm');
      // Close the modal
      const modal = document.getElementById(props.modalId);
      if (modal) {
        const bs = window.bootstrap;
        if (bs && bs.Modal) {
          const instance = bs.Modal.getInstance(modal) || new bs.Modal(modal);
          instance.hide();
        } else {
          modal.classList.remove('show');
          modal.setAttribute('aria-hidden', 'true');
          modal.style.display = 'none';
          const backdrops = document.querySelectorAll('.modal-backdrop');
          backdrops.forEach(b => b.remove());
          document.body.classList.remove('modal-open');
        }
      }
    };

    return {
      confirmAction
    };
  }
};
</script>

<style scoped>
/* Add any custom styles if needed */
</style>
