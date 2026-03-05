<template>
  <div class="ingredient-item" :class="{ 'is-medium': localIngredient.isMedium }">
    <div class="ingredient-header">
      <span class="ingredient-number">{{ index + 1 }}.</span>
      <SearchBlock 
        :value="ingredient.product ? ingredient.product.name : ''"
        @select="handleProductSelect"
      />
      <button @click="remove" class="btn-remove">✕</button>
    </div>
    
    <div v-if="ingredient.product" class="ingredient-config">
      <div class="weight-block">
        <label>Вес, г</label>
        <input 
          v-model.number="localIngredient.weight" 
          type="number" 
          class="inp-weight"
          placeholder="0"
          @input="updateLosses"
        />    

        <!-- ⭐ ЧЕКБОКС "Не считать в расчёте" -->
        <label class="medium-checkbox" title="Не учитывать в весе и БЖУ">
          <input 
            type="checkbox" 
            v-model="localIngredient.isMedium" 
            @change="updateLosses"
          />
          <span class="checkmark"></span>
          <span class="label-text">Не считать</span>
        </label>
      </div>

      <div class="waste-select-group">
        <div class="select-wrapper">
          <div class="group">
            <label>Тип продукта</label>
            <select v-model="localIngredient.wasteType" class="select-custom" @change="updateLosses">
              <option value="semi-finished">Полуфабрикат (ПФ)</option>
              <option value="raw">Сырье</option>
            </select>
          </div>
          <div class="select-hint" :class="localIngredient.wasteType">
            <span v-if="localIngredient.wasteType === 'semi-finished'">
              ℹ️ <strong>Без механической обработки</strong>
            </span>
            <span v-else>
              ℹ️ <strong>С механической обработкой</strong>
            </span>
          </div>
        </div>
        
        <div class="select-wrapper">
          <div class="group">
            <label>Способ тепловой обработки</label>
            <select v-model="localIngredient.cookingMethod" class="select-custom" @change="updateLosses">
              <option value="none">Без обработки</option>
              <option v-for="m in cookingMethods" :key="m.id" :value="m.id">{{ m.name }}</option>
            </select>
          </div>
        </div>
      </div>
      
      <!-- ⭐ НОВЫЙ БЛОК: вода при набухании -->
      <div v-if="localIngredient.isAbsorption && localIngredient.waterAbsorption > 0" class="water-badge">
        💧 +{{ Math.round(localIngredient.waterAbsorption) }} г воды
      </div>
      
      <div v-if="localIngredient.warning" class="warning-box">
        {{ localIngredient.warning }}
      </div>
      
      <!-- Убираем старый badge набухания, так как вода теперь отдельно -->
      <!-- <span v-if="localIngredient.isAbsorption" class="absorption-badge">
          💧 Набухание ×{{ (localIngredient.thermalWaste / 100).toFixed(1) }}
      </span> -->
      
      <div class="losses-display">
        Потери массы: МО: <strong>{{ localIngredient.mechanicalWaste }}%</strong> | 
        ТО: <strong>{{ localIngredient.isAbsorption ? 'Набухание' : localIngredient.thermalWaste + '%' }}</strong>
      </div>     
      
    </div>
  </div>
</template>

<script>
import SearchBlock from './SearchBlock.vue';

export default {
  name: 'IngredientItem',
  components: { SearchBlock },
  props: {
    ingredient: Object,
    index: Number,
    cookingMethods: Array
  },
  emits: ['product-selected', 'update', 'remove'],
  computed: {
    localIngredient: {
      get() {
        return this.ingredient;
      },
      set(value) {
        this.$emit('update:ingredient', value);
      }
    }
  },
  methods: {
    handleProductSelect(product) {
      this.$emit('product-selected', product);
    },
    updateLosses() {
      this.$emit('update', this.localIngredient);
    },
    remove() {
      this.$emit('remove');
    },
    hasNutrientLosses(ingredient) {
      return ingredient.product && ingredient.cookingMethod !== 'none';
    }
  }
}
</script>

<style scoped>
.ingredient-item {
  background: var(--bg);
  padding: 15px;
  border-radius: 8px;
  border: 1px solid var(--border);
  margin-bottom: 10px;
}

.ingredient-item.is-medium {
  opacity: 0.7;
  border-left: 3px dashed var(--warn);
  background: rgba(255, 193, 7, 0.05);
}

.medium-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
  font-size: 0.9rem;
  color: var(--text-second);
}

.medium-checkbox input {
  cursor: pointer;
  accent-color: var(--warn);
  width: 16px;
  height: 16px;
}

.medium-checkbox .label-text {
  position: relative;
}

.medium-checkbox .label-text::after {
  content: "ℹ️";
  margin-left: 4px;
  font-size: 0.8em;
  cursor: help;
}

.ingredient-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.ingredient-number {
  font-weight: 600;
  color: var(--text-main);
  font-size: 1.1rem;
  margin-right: 10px;
}

.btn-remove {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: var(--text-main);
  padding: 0.25rem;
  border-radius: 50%;
  transition: all 0.2s;
}

.btn-remove:hover {
  background-color: var(--text-second);
  color: white;
  transform: rotate(90deg);
}

.ingredient-config {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.weight-block {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
}

.weight-block label {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
}

.inp-weight {
  padding: 0.75rem;
  background-color: var(--bg);
  border-radius: 0.5rem;
  border: 1px solid var(--border);
  font-size: 1rem;
  transition: border-color 0.2s;
  width: 100px;
}

.inp-weight:focus {
  outline: none;
  border: 1px solid var(--hover);
}

.waste-select-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.select-wrapper {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.group label {
  font-weight: 600;
  color: var(--text-main);
  white-space: nowrap;
}

.select-custom {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background-color: var(--bg);
  color: var(--text-main);
}

.select-hint {
  margin-top: 4px;
  font-size: 0.8rem;
  line-height: 1.2;
  padding: 6px 10px;
  border-radius: 4px;
  background-color: var(--bg);
  border-left: 3px solid var(--border);
  color: var(--text-second);
}

.warning-box {
  background-color: #fef3c7;
  color: #92400e;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 0.9rem;
}

/* ⭐ СТИЛИ ДЛЯ BADGE ВОДЫ */
.water-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #0ea5e9;
  color: white;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 500;
  width: fit-content;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

.losses-display {
  padding: 8px;
  background-color: #dbeafe;
  border-radius: 4px;
  font-size: 0.9rem;
  color: var(--text-main);
}

.absorption-badge {
  font-size: 0.85em;
  color: #17a2b8;
  background: #e0f7fa;
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: 8px;
}

.losses-display strong {
  color: #1e40af;
}
</style>