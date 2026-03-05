<template>
  <div class="admin-section">
    <div class="section-header">
      <h4>📋 Управление продуктами</h4>
      <button @click="$emit('refresh')" :disabled="loading" class="btn-refresh">
        {{ loading ? 'Загрузка...' : '🔄 Обновить' }}
      </button>
    </div>
    
    <!-- Поиск -->
    <div class="search-box">
      <input 
        v-model="searchQuery" 
        type="text" 
        placeholder="🔍 Поиск по названию..." 
        class="form-input"
        @input="filterProducts"
      />
    </div>
    
    <!-- Список продуктов -->
    <div class="products-list">
      <div v-if="filteredProducts.length === 0" class="empty-list">
        <p>Продукты не найдены</p>
      </div>
      
      <AdminProductItem
        v-for="product in filteredProducts"
        :key="product.id || product.Продукт"
        :product="product"
        @edit="$emit('edit-product', $event)"
        @delete="$emit('delete-product', $event)"
      />
    </div>
  </div>
</template>

<script>
import AdminProductItem from './AdminProductItem.vue';

export default {
  name: 'AdminProductsList',
  components: { AdminProductItem },
  props: {
    products: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false }
  },
  emits: ['refresh', 'edit-product', 'delete-product'],
  data() {
    return {
      searchQuery: '',
      filteredProducts: []
    };
  },
  watch: {
    products: {
      handler: 'filterProducts',
      immediate: true
    }
  },
  methods: {
    filterProducts() {
      const query = this.searchQuery.toLowerCase().trim();
      if (!query) {
        this.filteredProducts = this.products;
        return;
      }
      this.filteredProducts = this.products.filter(p => 
        p.Продукт?.toLowerCase().includes(query)
      );
    }
  }
};
</script>

<style scoped>
.admin-section {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.section-header h4 {
  margin: 0;
  color: var(--text-main);
}

.btn-refresh {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  padding: 0.4rem 0.8rem;
  font-size: 0.85rem;
  cursor: pointer;
  color: var(--text-main);
  transition: background 0.2s;
}

.btn-refresh:hover:not(:disabled) {
  background: var(--hover);
  color: white;
}

.search-box {
  margin-bottom: 1rem;
}

.form-input {
  width: 100%;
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

.products-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.empty-list {
  text-align: center;
  padding: 2rem;
  color: var(--text-second);
  font-style: italic;
}
</style>