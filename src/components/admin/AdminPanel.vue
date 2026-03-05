<template>
  <div v-if="isAdmin" class="admin-panel">
    <div class="admin-header">
      <h3>⚙️ Панель администратора</h3>
      <button @click="$emit('close')" class="btn-close">✕</button>
    </div>
    
    <!-- Форма добавления продукта -->
    <AdminAddProductForm @product-added="handleProductAdded" />
    
    <!-- Список продуктов -->
    <AdminProductsList
      :products="products"
      :loading="loadingProducts"
      @refresh="loadProducts"
      @edit-product="openEditModal"
      @delete-product="confirmDelete"
    />
    
    <!-- Секция бэкапов -->
    <AdminBackupSection 
      :stats="stats" 
      @backup-created="loadStats" 
    />
    
    <!-- Модалка редактирования -->
    <AdminEditProductModal
      v-model="showEditModal"
      :product="editingProduct"
      @product-updated="handleProductUpdated"
    />
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import AdminAddProductForm from './AdminAddProductForm.vue';
import AdminProductsList from './AdminProductsList.vue';
import AdminBackupSection from './AdminBackupSection.vue';
import AdminEditProductModal from './AdminEditProductModal.vue';

export default {
  name: 'AdminPanel',
  components: {
    AdminAddProductForm,
    AdminProductsList,
    AdminBackupSection,
    AdminEditProductModal
  },
  emits: ['close'],
  data() {
    return {
      products: [],
      loadingProducts: false,
      stats: null,
      showEditModal: false,
      editingProduct: null
    };
  },
  computed: {
    ...mapGetters(['isAuthenticated', 'currentUser', 'isAdmin'])
  },
  mounted() {
    if (this.isAdmin) {
      this.loadStats();
      this.loadProducts();
    }
  },
  methods: {
    async loadStats() {
      try {
        const response = await fetch('/api/admin/status', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (response.ok) {
          this.stats = await response.json();
        }
      } catch (e) {
        console.error('Ошибка загрузки статистики:', e);
      }
    },
    
    async loadProducts() {
      this.loadingProducts = true;
      try {
        const response = await fetch('/data/products-offline.json');
        if (response.ok) {
          const data = await response.json();
          this.products = Array.isArray(data) ? data : [];
        }
      } catch (e) {
        console.error('Ошибка загрузки продуктов:', e);
      } finally {
        this.loadingProducts = false;
      }
    },
    
    handleProductAdded() {
      this.loadStats();
      this.loadProducts();
    },
    
    handleProductUpdated() {
      this.loadProducts();
    },
    
    openEditModal(product) {
      this.editingProduct = product;
      this.showEditModal = true;
    },
    
  async confirmDelete(product) {  
      const productId = typeof product === 'object' ? product.id : null;
      const productName = typeof product === 'object' ? product.name : product;
      
      if (!productName || !confirm(`Удалить продукт "${productName}"?`)) return;
      
      try {
        const response = await fetch('/api/admin/delete-product', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ 
            productId,  // ⭐ Передаём ID (приоритет)
            productName // ⭐ И название как фоллбэк
          })
        });
        
        const result = await response.json();
        
        if (response.ok) {
          this.loadStats();
          this.loadProducts();
        } else {
          // Показываем похожие названия, если сервер вернул
          if (result.similar?.length) {
            alert(`❌ ${result.message}\n\nПохожие продукты:\n${result.similar.map(s => s.name).join('\n')}`);
          } else {
            alert(`❌ ${result.message}`);
          }
        }
      } catch (e) {
        alert('❌ Ошибка сети');
      }
    }
  }
};
</script>

<style scoped>
.admin-panel {
  background: var(--bg);
  border: 2px solid var(--hover);
  border-radius: 1rem;
  padding: 1rem;
  margin: 1rem 0;
  box-shadow: 0 5px 15px var(--hover);
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border);
}

.admin-header h3 {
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
</style>