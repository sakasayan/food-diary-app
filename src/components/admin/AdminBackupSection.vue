<template>
  <div class="admin-section">
    <h4>💾 Резервное копирование</h4>       
    <button @click="handleBackup" :disabled="loading" class="btn-secondary">
      {{ loading ? 'Создание...' : 'Создать резервную копию' }}
    </button>
    <p v-if="message" :class="message.type">{{ message.text }}</p>
    
    <div v-if="stats" class="backup-stats">
      <small>Продуктов: {{ stats.productsCount }} | Рецептов: {{ stats.recipesCount }}</small>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminBackupSection',
  props: {
    stats: { type: Object, default: null }
  },
  emits: ['backup-created'],
  data() {
    return {
      loading: false,
      message: null
    };
  },
  methods: {
    async handleBackup() {
      this.loading = true;
      this.message = null;
      
      try {
        const response = await fetch('/api/admin/backup', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        
        const result = await response.json();
        
        if (response.ok) {
          this.message = { type: 'success', text: '✅ Резервная копия создана!' };
          this.$emit('backup-created');
        } else {
          this.message = { type: 'error', text: `❌ ${result.message}` };
        }
      } catch (e) {
        this.message = { type: 'error', text: '❌ Ошибка сети' };
      } finally {
        this.loading = false;
      }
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

.admin-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.admin-section h4 {
  margin: 0 0 0.75rem 0;
  color: var(--text-main);
}

.hint {
  font-size: 0.85rem;
  color: var(--text-second);
  margin-bottom: 0.75rem;
}

.btn-secondary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text-main);
  transition: background 0.2s;
}

.btn-secondary:hover:not(:disabled) {
  background: var(--hover);
  color: white;
}

.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.success { color: #22c55e; font-weight: 500; margin-top: 0.5rem; }
.error { color: var(--error); font-weight: 500; margin-top: 0.5rem; }

.backup-stats {
  margin-top: 0.5rem;
  color: var(--text-second);
}
</style>