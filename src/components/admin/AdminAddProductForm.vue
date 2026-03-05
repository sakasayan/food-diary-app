<template>
  <div class="admin-section">
    <h4>📦 Добавить продукт (сырьё)</h4>
    
    <form @submit.prevent="handleSubmit" class="admin-form" @keydown="handleKeyDown">
      <!-- Основные поля -->
      <div class="form-row">
        <input 
          v-model="localProduct.Продукт" 
          placeholder="Название*" 
          required 
          class="form-input" 
        />
        <select v-model="localProduct.Тип" class="form-input">
          <option value="сырье">Сырьё</option>
          <option value="готовое">Готовое блюдо</option>
          <option value="БАД">БАД</option>
        </select>
      </div>
      
      <!-- Макронутриенты -->
      <div class="nutrient-group">
        <h5>Макронутриенты</h5>
        <div class="form-row">
          <div 
            v-for="key in MACRO_KEYS.filter(k => k !== 'fiber')" 
            :key="key"
            class="form-field"
          >
            <label>{{ NUTRIENT_DISPLAY_NAMES[key] }}</label>
            <input 
              v-model.number="localProduct[key]" 
              type="number" 
              :step="key === 'kcal' ? '1' : '0.01'"
              :placeholder="`${NUTRIENT_DISPLAY_NAMES[key]} (${NUTRIENT_UNITS[`macro.${key}`]})`"
              class="form-input no-spinner"
            />
          </div>
        </div>
        <div class="form-field full-width">
          <label>{{ NUTRIENT_DISPLAY_NAMES.fiber }}</label>
          <input 
            v-model.number="localProduct.fiber" 
            type="number" 
            step="0.01"
            :placeholder="`${NUTRIENT_DISPLAY_NAMES.fiber} (${NUTRIENT_UNITS['macro.fiber']})`"
            class="form-input no-spinner"
          />
        </div>
      </div>
      
      <!-- Гликемический индекс -->
      <div class="nutrient-group">
        <h5>📊 Гликемический индекс</h5>
        <div class="form-row">
          <div class="form-field">
            <label>ГИ (сырой)</label>
            <input 
              v-model.number="localProduct['ГИ(сырой)']" 
              type="number" 
              step="1"
              min="0"
              max="100"
              placeholder="0–100"
              class="form-input no-spinner"
            />
          </div>
          <div class="form-field">
            <label>ГИ (после термообработки)</label>
            <input 
              v-model.number="localProduct['ГИ(термо)']" 
              type="number" 
              step="1"
              min="0"
              max="100"
              placeholder="0–100"
              class="form-input no-spinner"
            />
          </div>
        </div>
      </div>
      
      <!-- Потери при обработке -->
      <div class="nutrient-group">
        <h5>⚙️ Потери при обработке (%)</h5>
        <div class="processing-subgroup">
          <h6>Механическая обработка</h6>
          <div class="form-row">
            <div class="form-field full-width">
              <label>Потери при чистке/нарезке (МО)</label>
              <input 
                v-model.number="localProduct['потери_МО']" 
                type="number" 
                step="0.1"
                min="0"
                max="100"
                placeholder="0–100%"
                class="form-input no-spinner"
              />
            </div>
          </div>
        </div>
        <div class="processing-subgroup">
          <h6>Тепловая обработка</h6>
          <div class="form-row">
            <div class="form-field" v-for="method in THERMAL_METHODS" :key="method">
              <label>{{ THERMAL_METHODS_LABELS[method] }}</label>
              <input 
                v-model.number="localProduct[method]" 
                type="number" 
                :step="method === 'привар' ? '1' : '0.1'"
                :min="method === 'привар' ? 0 : 0"
                :max="method === 'привар' ? undefined : 100"
                :placeholder="method === 'привар' ? '>100 = набухание' : '%'"
                class="form-input no-spinner"
                :title="method === 'привар' ? 'Значение >100 означает коэффициент набухания (напр. 280 = ×2.8)' : ''"
              />
            </div>
          </div>
          <small class="field-hint" v-if="showPrivarHint">
            💡 Для набухания (макароны, крупы) укажите значение >100 (напр. 280 = увеличение веса в 2.8 раза)
          </small>
        </div>
      </div>
      
      <!-- ⭐ АМИНОКИСЛОТЫ -->
      <div class="nutrient-group">
        <h5>🧬 Аминокислоты (г/100г)</h5>
        <div class="form-row">
          <div 
            v-for="key in AMINO_ACID_KEYS" 
            :key="`amino_${key}`"
            class="form-field"
          >
            <label>{{ AMINO_ACID_DISPLAY_NAMES[key] }}</label>
            <input 
              v-model.number="localProduct[key]" 
              type="number" 
              step="0.01"
              min="0"
              :placeholder="`${AMINO_ACID_DISPLAY_NAMES[key]} (г)`"
              class="form-input no-spinner"
            />
          </div>
        </div>
      </div>
      
      <!-- ⭐ ДЕТАЛИ ЖИРОВ -->
      <div class="nutrient-group">
        <h5>🥑 Детали жиров (г/100г)</h5>
        <div class="form-row">
          <div 
            v-for="key in FAT_DETAIL_KEYS" 
            :key="`fat_${key}`"
            class="form-field"
          >
            <label>{{ FAT_DETAIL_DISPLAY_NAMES[key] }}</label>
            <input 
              v-model.number="localProduct[key]" 
              type="number" 
              step="0.01"
              min="0"
              :placeholder="`${FAT_DETAIL_DISPLAY_NAMES[key]} (г)`"
              class="form-input no-spinner"
            />
          </div>
        </div>
      </div>
      
      <!-- ⭐ ДРУГИЕ ВЕЩЕСТВА -->
      <div class="nutrient-group">
        <h5>🔬 Другие вещества</h5>
        <div class="form-row">
          <div class="form-field full-width">
            <label>Гидрохинон</label>
            <input 
              v-model="localProduct['Гидрохинон']" 
              type="text"
              placeholder="нет / значение"
              class="form-input"
            />
            <small class="field-hint">Обычно "нет" для большинства продуктов</small>
          </div>
        </div>
      </div>
      
      <!-- Витамины -->
      <div class="nutrient-group">
        <h5>Витамины</h5>
        <div class="form-row">
          <div 
            v-for="key in VITAMIN_KEYS" 
            :key="`vit_${key}`"
            class="form-field"
          >
            <label>{{ NUTRIENT_DISPLAY_NAMES[key] }}</label>
            <input 
              v-model.number="localProduct[key]" 
              type="number" 
              step="0.01"
              :placeholder="`${NUTRIENT_DISPLAY_NAMES[key]} (${NUTRIENT_UNITS[`vitamins.${key}`]})`"
              class="form-input no-spinner"
            />
          </div>
        </div>
      </div>
      
      <!-- Минералы -->
      <div class="nutrient-group">
        <h5>Минералы</h5>
        <div class="form-row">
          <div 
            v-for="key in MINERAL_KEYS" 
            :key="`min_${key}`"
            class="form-field"
          >
            <label>{{ NUTRIENT_DISPLAY_NAMES[key] }}</label>
            <input 
              v-model.number="localProduct[key]" 
              type="number" 
              :step="['i', 'cu', 'se', 'f', 'mo', 'co', 'b', 'cr'].includes(key) ? '0.1' : '1'"
              :placeholder="`${NUTRIENT_DISPLAY_NAMES[key]} (${NUTRIENT_UNITS[`minerals.${key}`]})`"
              class="form-input no-spinner"
            />
          </div>
        </div>
      </div>
      
      <button type="submit" :disabled="loading" class="btn-primary">
        {{ loading ? 'Сохранение...' : 'Добавить продукт' }}
      </button>
      <p v-if="message" :class="message.type">{{ message.text }}</p>
    </form>
  </div>
</template>

<script>
import { 
  NUTRIENT_UNITS, 
  NUTRIENT_DISPLAY_NAMES,
  VITAMIN_KEYS, 
  MINERAL_KEYS, 
  MACRO_KEYS 
} from '@/utils/nutrientConfig';

// ⭐ НОВЫЕ КОНФИГИ ДЛЯ ДОБАВЛЕННЫХ ПОЛЕЙ

// Аминокислоты
export const AMINO_ACID_KEYS = [
  'Валин', 'Изолейцин', 'Лейцин', 'Лизин', 
  'Метионин', 'Треонин', 'Триптофан', 'Фенилаланин'
];

export const AMINO_ACID_DISPLAY_NAMES = {
  'Валин': 'Валин',
  'Изолейцин': 'Изолейцин', 
  'Лейцин': 'Лейцин',
  'Лизин': 'Лизин',
  'Метионин': 'Метионин',
  'Треонин': 'Треонин',
  'Триптофан': 'Триптофан',
  'Фенилаланин': 'Фенилаланин'
};

// Детали жиров
export const FAT_DETAIL_KEYS = [
  'НЖК', 'МНЖК', 'ПНЖК', 'Омега-3', 'Омега-6', 'Омега-9', 'Холестерин'
];

export const FAT_DETAIL_DISPLAY_NAMES = {
  'НЖК': 'НЖК (насыщ.)',
  'МНЖК': 'МНЖК',
  'ПНЖК': 'ПНЖК',
  'Омега-3': 'Омега-3',
  'Омега-6': 'Омега-6',
  'Омега-9': 'Омега-9',
  'Холестерин': 'Холестерин'
};

// Методы тепловой обработки
export const THERMAL_METHODS = ['варка', 'привар', 'жарка', 'тушение', 'запекание', 'припускание'];

export const THERMAL_METHODS_LABELS = {
  'варка': 'Варка',
  'привар': 'Привар',
  'жарка': 'Жарка',
  'тушение': 'Тушение',
  'запекание': 'Запекание',
  'припускание': 'Припускание'
};

export default {
  name: 'AdminAddProductForm',
  emits: ['product-added'],
  
  setup() {
    return {
      NUTRIENT_UNITS,
      NUTRIENT_DISPLAY_NAMES,
      VITAMIN_KEYS,
      MINERAL_KEYS,
      MACRO_KEYS,
      AMINO_ACID_KEYS,
      AMINO_ACID_DISPLAY_NAMES,
      FAT_DETAIL_KEYS,
      FAT_DETAIL_DISPLAY_NAMES,
      THERMAL_METHODS,
      THERMAL_METHODS_LABELS
    };
  },
  
  data() {
    return {
      loading: false,
      message: null,
      localProduct: this.getEmptyProduct()
    };
  },
  
  computed: {
    showPrivarHint() {
      return this.localProduct['привар'] > 100;
    }
  },
  
  methods: {
    getEmptyProduct() {
      const product = {
        'Продукт': '',
        'Тип': 'сырье'
      };
      
      // Макронутриенты
      MACRO_KEYS.forEach(key => { product[key] = 0; });
      
      // Витамины
      VITAMIN_KEYS.forEach(key => { product[key] = 0; });
      
      // Минералы
      MINERAL_KEYS.forEach(key => { product[key] = 0; });
      
      // ⭐ Аминокислоты
      AMINO_ACID_KEYS.forEach(key => { product[key] = 0; });
      
      // ⭐ Детали жиров
      FAT_DETAIL_KEYS.forEach(key => { product[key] = 0; });
      
      // ⭐ Гликемический индекс
      product['ГИ(сырой)'] = 0;
      product['ГИ(термо)'] = 0;
      
      // ⭐ Потери при обработке
      product['потери_МО'] = 0;
      THERMAL_METHODS.forEach(method => { product[method] = method === 'привар' ? 0 : 0; });
      
      // ⭐ Другие вещества
      product['Гидрохинон'] = 'нет';
      
      return product;
    },
    
    resetForm() {
      this.localProduct = this.getEmptyProduct();
    },
    
    // ⭐ ОБРАБОТКА НАВИГАЦИИ СТРЕЛКАМИ
    handleKeyDown(e) {
      // Обрабатываем только если нажали стрелку в числовом поле
      if (e.target.type !== 'number') return;
      
      const inputs = Array.from(this.$el.querySelectorAll('input.no-spinner'));
      const currentIndex = inputs.indexOf(e.target);
      
      if (currentIndex === -1) return;
      
      // Стрелка вправо → следующее поле
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextInput = inputs[currentIndex + 1];
        if (nextInput) {
          nextInput.focus();
          nextInput.select(); // Выделить текст для удобного ввода
        }
      }
      
      // Стрелка влево ← предыдущее поле
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevInput = inputs[currentIndex - 1];
        if (prevInput) {
          prevInput.focus();
          prevInput.select();
        }
      }
    },
    
    async handleSubmit() {
      this.loading = true;
      this.message = null;
      
      try {
        const response = await fetch('/api/admin/add-product', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ productData: this.localProduct })
        });
        
        const result = await response.json();
        
        if (response.ok) {
          this.message = { 
            type: 'success', 
            text: `✅ Продукт "${this.localProduct.Продукт}" добавлен!` 
          };
          this.$emit('product-added');
          this.resetForm();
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

.admin-section h4 {
  margin: 0 0 0.75rem 0;
  color: var(--text-main);
}

.admin-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 0.5rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.form-field label {
  font-size: 0.75rem;
  color: var(--text-second);
  font-weight: 500;
}

.form-input {
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background: var(--bg);
  color: var(--text-main);
  font-size: 0.9rem;
 
}

/* Chrome, Safari, Edge, Opera: убрать стрелочки у number input */
.form-input.no-spinner::-webkit-outer-spin-button,
.form-input.no-spinner::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.form-input:focus {
  outline: none;
  border-color: var(--hover);
}

.form-input::placeholder {
  color: var(--text-second);
  opacity: 0.7;
}

.field-hint {
  font-size: 0.7rem;
  color: var(--text-second);
  font-style: italic;
  margin-top: 0.25rem;
  display: block;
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

/* Подгруппы для потерь */
.processing-subgroup {
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px dashed var(--border);
}

.processing-subgroup:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.processing-subgroup h6 {
  margin: 0 0 0.5rem 0;
  font-size: 0.85rem;
  color: var(--text-main);
  font-weight: 600;
}

.btn-primary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  background: var(--hover);
  color: white;
  transition: background 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background: var(--warn);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.success { color: #22c55e; font-weight: 500; margin-top: 0.5rem; }
.error { color: var(--error); font-weight: 500; margin-top: 0.5rem; }

/* Адаптив */
@media (max-width: 600px) {
  .form-row {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>