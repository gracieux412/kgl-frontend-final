<script setup>
defineProps({
  currentPage: {
    type: Number,
    required: true
  },
  totalPages: {
    type: Number,
    required: true
  },
  totalItems: {
    type: Number,
    default: 0
  }
});

const emit = defineEmits(['update:page']);

const changePage = (page) => {
  if (page >= 1 && page <= props.totalPages) {
    emit('update:page', page);
  }
};
</script>

<template>
  <div class="d-flex justify-content-between align-items-center mt-3">
    <div class="text-muted small">
      Showing page {{ currentPage }} of {{ totalPages }} ({{ totalItems }} items)
    </div>
    <nav v-if="totalPages > 1">
      <ul class="pagination pagination-sm mb-0">
        <li class="page-item" :class="{ disabled: currentPage === 1 }">
          <button class="page-link" @click="$emit('update:page', currentPage - 1)">
            <i class="bi bi-chevron-left"></i>
          </button>
        </li>
        <li 
          v-for="page in totalPages" 
          :key="page" 
          class="page-item" 
          :class="{ active: page === currentPage }"
        >
          <button class="page-link" @click="$emit('update:page', page)">{{ page }}</button>
        </li>
        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
          <button class="page-link" @click="$emit('update:page', currentPage + 1)">
            <i class="bi bi-chevron-right"></i>
          </button>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
.page-link {
  cursor: pointer;
}
</style>
