<template>
  <div class="product-item">
    <div class="product-info">
      <span class="product-name">{{ product.Продукт }}</span>
      <span class="product-type" :class="product.Тип">{{ product.Тип }}</span>
      <small class="product-meta">
        🔥 {{ product.Калории }} ккал | Б:{{ product.protein }}г Ж:{{ product.fat }}г У:{{ product.carbs }}г
      </small>
    </div>
    
    <div class="product-actions">
      <button @click="$emit('edit', product)" class="btn-icon btn-edit" title="Редактировать">✏️</button>
      <button 
        @click="$emit('delete', { id: product.id, name: product.Продукт })" 
        class="btn-icon btn-delete" 
        title="Удалить"
      >
        🗑️
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminProductItem',
  props: {
    product: { type: Object, required: true }
  },
  emits: ['edit', 'delete']
};
</script>

<style scoped>
.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 0.5rem;
  border: 1px solid var(--border);
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
}

.product-name {
  font-weight: 600;
  color: var(--text-main);
}

.product-type {
  font-size: 0.75rem;
  padding: 0.1rem 0.5rem;
  border-radius: 4px;
  width: fit-content;
  text-transform: uppercase;
  font-weight: 500;
}

.product-type.сырье { background: #3b82f6; color: white; }
.product-type.готовое { background: #8b5cf6; color: white; }

.product-meta {
  font-size: 0.75rem;
  color: var(--text-second);
}

.product-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-icon {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background 0.2s;
}

.btn-edit:hover { background: rgba(59, 130, 246, 0.2); }
.btn-delete:hover { background: rgba(239, 68, 68, 0.2); }
</style>