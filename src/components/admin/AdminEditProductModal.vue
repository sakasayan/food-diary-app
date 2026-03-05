<template>
  <div v-if="modelValue" class="modal-overlay" @click.self="$emit('update:modelValue', false)">
    <div class="modal-card">
      <div class="modal-header">
        <h4>✏️ Редактировать продукт</h4>
        <button @click="$emit('update:modelValue', false)" class="btn-close">✕</button>
      </div>
      
      <form @submit.prevent="handleSubmit" class="admin-form">
        <div class="form-row">
          <input v-model="localProduct.Продукт" placeholder="Название*" required class="form-input" />
          <select v-model="localProduct.Тип" class="form-input">
            <option value="сырье">Сырьё</option>
            <option value="готовое">Готовое блюдо</option>
          </select>
        </div>
        
        <div class="nutrient-group">
          <h5>Макронутриенты</h5>
          <div class="form-row">
            <input v-model.number="localProduct.protein" type="number" step="0.01" placeholder="Белки" class="form-input" />
            <input v-model.number="localProduct.fat" type="number" step="0.01" placeholder="Жиры" class="form-input" />
            <input v-model.number="localProduct.carbs" type="number" step="0.01" placeholder="Углеводы" class="form-input" />
            <input v-model.number="localProduct.Калории" type="number" step="1" placeholder="Калории" class="form-input" />
          </div>
        </div>
        
        <div class="modal-actions">
          <button type="button" @click="$emit('update:modelValue', false)" class="btn-secondary">Отмена</button>
          <button type="submit" :disabled="loading" class="btn-primary">
            {{ loading ? 'Сохранение...' : 'Сохранить' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminEditProductModal',
  props: {
    modelValue: { type: Boolean, default: false },
    product: { type: Object, default: () => ({}) }
  },
  emits: ['update:modelValue', 'product-updated'],
  data() {
    return {
      loading: false,
      localProduct: {}
    };
  },
  watch: {
    product: {
      handler(newVal) {
        this.localProduct = { ...newVal };
      },
      immediate: true
    }
  },
  methods: {
    async handleSubmit() {
      this.loading = true;
      try {
        const response = await fetch('/api/admin/update-product', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ 
            productData: this.localProduct,
            originalName: this.product.Продукт
          })
        });
        
        const result = await response.json();
        
        if (response.ok) {
          this.$emit('product-updated');
          this.$emit('update:modelValue', false);
        } else {
          alert(`❌ ${result.message}`);
        }
      } catch (e) {
        alert('❌ Ошибка сети');
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-card {
  background: var(--bg);
  border-radius: 1rem;
  padding: 1.5rem;
  max-width: 500px;
  width: 100%;
  border: 1px solid var(--border);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border);
}

.modal-header h4 {
  margin: 0;
  color: var(--text-main);
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text-second);
}

.admin-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.5rem;
}

.form-input {
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background: var(--bg);
  color: var(--text-main);
  font-size: 0.9rem;
}

.form-input:focus {
  outline: none;
  border-color: var(--hover);
}

.nutrient-group {
  background: rgba(102, 126, 234, 0.05);
  padding: 0.75rem;
  border-radius: 0.5rem;
}

.nutrient-group h5 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: var(--text-second);
}

.modal-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

.btn-primary, .btn-secondary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-primary {
  background: var(--hover);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--warn);
}

.btn-secondary {
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text-main);
}

.btn-primary:disabled, .btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>