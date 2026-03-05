<template>
  <div class="button-container">
    <button @click="handleSave" :disabled="!canSave" class="btn-add">Сохранить блюдо</button>
    <button @click="handleClose" class="btn-close-modal">Отмена</button>
  </div>
</template>

<script>
export default {
  name: 'SaveButton',
  props: {
    canSave: Boolean
  },
  emits: ['save', 'close'],
  methods: {
    handleSave() {
      this.$emit('save');
    },
    handleClose() {
      this.$emit('close');
    }
  }
}
</script>

<style scoped>
.button-container {
  display: flex;
  gap: 10px;
  margin-bottom: 1rem;
}

.btn-add {
  background-color: #10b981;
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  flex: 1;
}

.btn-add:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.btn-add:hover:not(:disabled) {
  background-color: #059669;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.btn-close-modal {
  background-color: #ef4444;
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  flex: 1;
}

.btn-close-modal:hover {
  background-color: #dc2626;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
</style>