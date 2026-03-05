<!-- src/components/IngredientEditor.vue -->
<template>
  <div class="ingredient-editor">
    <div class="editor-header">
      <span class="ingredient-title">Ингредиент {{ index + 1 }}</span>
      <button @click="removeIngredient" class="btn-remove" title="Удалить">
        ✕
      </button>
    </div>
    
    <div class="editor-content">
      <!-- Поиск продукта -->
      <div class="search-wrapper">
        <label>Продукт</label>
        <SearchBlock 
          :value="localIngredient.product ? localIngredient.product.name : ''"
          @select="handleProductSelect"
        />
      </div>
      
      <!-- Вес продукта -->
      <div class="weight-wrapper" v-if="localIngredient.product">
        <label>Вес (г)</label>
        <div class="weight-input-group">
          <input 
            v-model.number="localIngredient.weight" 
            type="number" 
            class="weight-input"
            placeholder="0"
            min="0"
            @input="validateWeight"
          />
          <span class="weight-unit">г</span>
        </div>
      </div>
      
      <!-- Информация о продукте -->
      <div v-if="localIngredient.product" class="product-info">
        <div class="info-row">
          <span class="info-label">Калории:</span>
          <span class="info-value">{{ kcalPer100g }} ккал/100г</span>
        </div>
        <div class="info-row">
          <span class="info-label">Б/Ж/У:</span>
          <span class="info-value">
            {{ localIngredient.product.protein }}г / 
            {{ localIngredient.product.fat }}г / 
            {{ localIngredient.product.carbs }}г
          </span>
        </div>
        <div v-if="localIngredient.weight" class="info-row total">
          <span class="info-label">Итого:</span>
          <span class="info-value total-kcal">
            {{ totalKcal }} ккал
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import SearchBlock from './SearchBlock.vue';

export default {
  name: 'IngredientEditor',
  components: { SearchBlock },
  props: {
    ingredient: {
      type: Object,
      required: true
    },
    index: {
      type: Number,
      required: true
    }
  },
  emits: ['update:ingredient', 'remove'],
  computed: {
    localIngredient: {
      get() {
        return this.ingredient;
      },
      set(value) {
        this.$emit('update:ingredient', value);
      }
    },
    kcalPer100g() {
      return this.localIngredient.product?.kcal || 0;
    },
    totalKcal() {
      if (!this.localIngredient.product || !this.localIngredient.weight) return 0;
      return Math.round((this.kcalPer100g * this.localIngredient.weight) / 100);
    }
  },
  methods: {
    handleProductSelect(product) {
      this.localIngredient.product = product;
      if (!this.localIngredient.weight) {
        this.localIngredient.weight = 100; // Дефолтный вес
      }
    },
    validateWeight() {
      if (this.localIngredient.weight < 0) {
        this.localIngredient.weight = 0;
      }
    },
    removeIngredient() {
      this.$emit('remove');
    }
  }
}
</script>

<style scoped>
.ingredient-editor {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 12px;
  transition: all 0.2s;
}

.ingredient-editor:hover {
  border-color: var(--hover);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border);
}

.ingredient-title {
  font-weight: 600;
  color: var(--text-main);
  font-size: 1rem;
}

.btn-remove {
  background: none;
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  color: var(--text-main);
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-remove:hover {
  background: var(--text-second);
  color: white;
  transform: rotate(90deg);
}

.editor-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-wrapper,
.weight-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.search-wrapper label,
.weight-wrapper label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-second);
}

.weight-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.weight-input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text-main);
  font-size: 1rem;
  transition: border-color 0.2s;
}

.weight-input:focus {
  outline: none;
  border-color: var(--hover);
}

.weight-unit {
  color: var(--text-second);
  font-weight: 600;
  font-size: 1rem;
}

.product-info {
  background: rgba(102, 126, 234, 0.05);
  border-radius: 8px;
  padding: 12px;
  margin-top: 8px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 0.9rem;
}

.info-row:not(:last-child) {
  border-bottom: 1px solid var(--border);
}

.info-label {
  color: var(--text-second);
  font-weight: 500;
}

.info-value {
  color: var(--text-main);
  font-weight: 600;
}

.info-row.total {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 2px solid var(--border);
}

.info-row.total .info-label {
  font-size: 1rem;
}

.info-row.total .info-value {
  font-size: 1.2rem;
  color: var(--warn);
}
</style>