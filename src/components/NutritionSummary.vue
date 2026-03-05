<template>
  <div class="wrap-card">
    <h3>Сводка</h3>
    <div v-if="totalNutrients">      
      <!-- Макронутриенты (граммы/ккал) -->
      <div class="sum-info">
        <div class="sum-info-text"><span>Белки</span> {{ totalNutrients.totalB }} г</div>
        <div class="sum-info-text"><span>Жиры</span> {{ totalNutrients.totalJ }} г</div>
        <div class="sum-info-text"><span>Углеводы</span> {{ totalNutrients.totalU }} г</div>
        <div class="sum-info-text"><span>Клетчатка</span> {{ totalNutrients.totalFiber || 0 }} г</div>
        
        <div class="sum-info-text"><span>Калории</span> {{ totalNutrients.totalKcal }} ккал</div> 
      </div> 
      
      <!-- Макронутриенты (% от нормы) -->
      <h4>Макронутриенты (% от нормы)</h4>
      <div class="nutrient-columns">
        <div v-for="(val, key) in totalNutrients.macros" :key="key" class="nutri-badge">
          <div class="label">
            {{ getMacroLabel(key) }}: 
            <span>{{ val }} {{ getMacroUnit(key) }}</span>
          </div>
          
          <!-- Две шкалы + два процента -->
          <div v-if="rawNutrients?.macros?.[key] !== undefined" class="dual-bars">
            <div 
              class="bar bar-raw" 
              :style="{ width: Math.min(calculatePercent(rawNutrients.macros[key], key, 'macro').percent, 100) + '%' }"
              :title="`До: ${rawNutrients.macros[key]} ${getMacroUnit(key)} (${calculatePercent(rawNutrients.macros[key], key, 'macro').percent}%)`"
            ></div>
            <div 
              class="bar bar-cooked" 
              :style="{ width: Math.min(calculatePercent(val, key, 'macro').percent, 100) + '%' }"
              :title="`После: ${val} ${getMacroUnit(key)} (${calculatePercent(val, key, 'macro').percent}%)`"
            ></div>
          </div>
          
          <!-- Два процента: до и после -->
          <div v-if="rawNutrients?.macros?.[key] !== undefined" class="percent-comparison">
            <span class="percent-raw">{{ calculatePercent(rawNutrients.macros[key], key, 'macro').percent }}%</span>
            <span class="percent-arrow">→</span>
            <span class="percent-cooked" :class="{ 'excess': calculatePercent(val, key, 'macro').excess > 0 }">
              {{ calculatePercent(val, key, 'macro').percent }}%
              <span v-if="calculatePercent(val, key, 'macro').excess > 0" class="excess-mark">+{{ calculatePercent(val, key, 'macro').excess }}%</span>
            </span>
          </div>
        </div>
      </div>
      
      <!-- ВИТАМИНЫ -->
      <h4>Витамины (% от нормы)</h4>
      <div class="nutrient-columns">
        <div v-for="(val, key) in totalNutrients.vitamins" :key="key" class="nutri-badge">
          <div class="label">
            {{ getNutrientLabel(key) }}: 
            <span>{{ val }} {{ getUnit(key) }}</span>
          </div>
          
          <div v-if="rawNutrients?.vitamins?.[key] !== undefined && rawNutrients.vitamins[key] > 0" class="dual-bars">
            <div 
              class="bar bar-raw" 
              :style="{ width: Math.min(calculatePercent(rawNutrients.vitamins[key], key, 'vitamin').percent, 100) + '%' }"
              :title="`До: ${rawNutrients.vitamins[key]} ${getUnit(key)} (${calculatePercent(rawNutrients.vitamins[key], key, 'vitamin').percent}%)`"
            ></div>
            <div 
              class="bar bar-cooked" 
              :style="{ width: Math.min(calculatePercent(val, key, 'vitamin').percent, 100) + '%' }"
              :title="`После: ${val} ${getUnit(key)} (${calculatePercent(val, key, 'vitamin').percent}%)`"
            ></div>
          </div>
          
          <div v-if="rawNutrients?.vitamins?.[key] !== undefined && rawNutrients.vitamins[key] > 0" class="percent-comparison">
            <span class="percent-raw">{{ calculatePercent(rawNutrients.vitamins[key], key, 'vitamin').percent }}%</span>
            <span class="percent-arrow">→</span>
            <span class="percent-cooked" :class="{ 'excess': calculatePercent(val, key, 'vitamin').excess > 0 }">
              {{ calculatePercent(val, key, 'vitamin').percent }}%
              <span v-if="calculatePercent(val, key, 'vitamin').excess > 0" class="excess-mark">+{{ calculatePercent(val, key, 'vitamin').excess }}%</span>
            </span>
          </div>
        </div>
      </div>
      
      <!-- МИНЕРАЛЫ -->
      <h4>Минералы (% от нормы)</h4>
      <div class="nutrient-columns">
        <div v-for="(val, key) in totalNutrients.minerals" :key="key" class="nutri-badge">
          <div class="label">
            {{ getNutrientLabel(key) }}: 
            <span>{{ val }} {{ getUnit(key) }}</span>
          </div>
          
          <div v-if="rawNutrients?.minerals?.[key] !== undefined && rawNutrients.minerals[key] > 0" class="dual-bars">
            <div 
              class="bar bar-raw" 
              :style="{ width: Math.min(calculatePercent(rawNutrients.minerals[key], key, 'mineral').percent, 100) + '%' }"
              :title="`До: ${rawNutrients.minerals[key]} ${getUnit(key)} (${calculatePercent(rawNutrients.minerals[key], key, 'mineral').percent}%)`"
            ></div>
            <div 
              class="bar bar-cooked" 
              :style="{ width: Math.min(calculatePercent(val, key, 'mineral').percent, 100) + '%' }"
              :title="`После: ${val} ${getUnit(key)} (${calculatePercent(val, key, 'mineral').percent}%)`"
            ></div>
          </div>
          
          <div v-if="rawNutrients?.minerals?.[key] !== undefined && rawNutrients.minerals[key] > 0" class="percent-comparison">
            <span class="percent-raw">{{ calculatePercent(rawNutrients.minerals[key], key, 'mineral').percent }}%</span>
            <span class="percent-arrow">→</span>
            <span class="percent-cooked" :class="{ 'excess': calculatePercent(val, key, 'mineral').excess > 0 }">
              {{ calculatePercent(val, key, 'mineral').percent }}%
              <span v-if="calculatePercent(val, key, 'mineral').excess > 0" class="excess-mark">+{{ calculatePercent(val, key, 'mineral').excess }}%</span>
            </span>
          </div>
        </div>
      </div> 
    </div>
  </div>
</template>

<script>
import { DAILY_NORM } from '@/data/dailyNorm.js';

const NUTRIENT_LABELS = {
  b1: 'B₁', b2: 'B₂', b4: 'B₄', b5: 'B₅', b6: 'B₆', b8: 'B₈', b9: 'B₉', b12: 'B₁₂',
  c: 'C', d: 'D', a: 'A', e: 'E', h: 'H', k2: 'K', pp: 'PP',
  ca: 'Ca', mg: 'Mg', na: 'Na', k: 'K', p: 'P', cl: 'Cl', s: 'S',
  fe: 'Fe', zn: 'Zn', i: 'I', cu: 'Cu', mn: 'Mn', se: 'Se', f: 'F',
  mo: 'Mo', co: 'Co', b: 'B', cr: 'Cr'
};

const MACRO_LABELS = {
  protein: 'Белки',
  fat: 'Жиры',
  carbs: 'Углеводы',
  fiber: 'Клетчатка',
  kcal: 'Калории'
};

const MACRO_UNITS = {
  protein: 'г',
  fat: 'г',
  carbs: 'г',
  fiber: 'г',
 // kcal: 'ккал'
};

const NUTRIENT_UNITS = {
  b1: 'мг', b2: 'мг', b4: 'мг', b5: 'мг', b6: 'мг', b8: 'мг', b9: 'мкг', b12: 'мкг',
  c: 'мг', d: 'мкг', a: 'мкг', e: 'мг', h: 'мкг', k2: 'мкг', pp: 'мг',
  ca: 'мг', mg: 'мг', na: 'мг', k: 'мг', p: 'мг', cl: 'мг', s: 'мг',
  fe: 'мг', zn: 'мг', i: 'мкг', cu: 'мкг', mn: 'мг', se: 'мкг', f: 'мкг',
  mo: 'мкг', co: 'мкг', b: 'мкг', cr: 'мкг'
};

export default {
  name: 'NutritionSummary',  
  props: {
    totalNutrients: { type: Object, required: false },
    rawNutrients: { type: Object, required: false, default: null },
    userWeight: { type: Number, default: 55 }
  },
  methods: {
    getNutrientLabel(key) {
      return NUTRIENT_LABELS[key] || key.toUpperCase();
    },
    getMacroLabel(key) {
      return MACRO_LABELS[key] || key;
    },
    getMacroUnit(key) {
      return MACRO_UNITS[key] || '';
    },
    getUnit(key) {
      return NUTRIENT_UNITS[key] || '';
    },
    calculatePercent(value, key, type = 'vitamin') {
  let norm;
  
  if (type === 'macro') {
    const normValue = DAILY_NORM.macronutrients?.[key];
    if (!normValue) return { percent: 0, excess: 0 };
    // ⭐ Все макронутриенты (включая kcal): норма на кг × вес пользователя
    norm = normValue * this.userWeight;
  } 
  else if (type === 'vitamin') {
    // ⭐ Для витамина К используем ключ 'k2'
    const lookupKey = key === 'k' ? 'k2' : key;
    norm = DAILY_NORM.vitamins?.[lookupKey];
  } 
  else if (type === 'mineral') {
    norm = DAILY_NORM.minerals?.[key];
  }
  
  // Если нормы нет или она 0 — возвращаем 0%
  if (!norm || norm === 0) return { percent: 0, excess: 0 };
  
  const percent = Math.round((value / norm) * 100);
  const excess = percent > 100 ? percent - 100 : 0;
  
  return { percent, excess }; 
}
  }
}
</script>

<style scoped>
.wrap-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: var(--bg);
  color: var(--text-main);
  border-radius: 1rem;
  box-shadow: 0 5px 7px var(--hover);
  overflow: hidden;
  padding: 1rem;  
}

h3, h4 {
  font-weight: 700;
  padding: 1vh 0;
  color: var(--text-main);
}

.sum-info {
  display: flex;
  justify-content: space-around;
  text-align: center;
  color: var(--text-main);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  padding: 1vh 1vw;
  margin: 1vh 0;
}

.sum-info-text {
  font-size: 1rem;
}

.sum-info-text span {
  display: block;
  font-weight: 600;
}

.nutrient-columns {
  display: flex;
  flex-wrap: wrap; 
  justify-content: space-between; 
  width: 100%;
  gap: 0.5rem;
}

.nutri-badge {
  font-size: 0.75rem;
  padding: 2px 6px;
  background: var(--bg);
  color: var(--text-main);
  border-radius: 4px;
  margin: 0.25rem;
  width: 45%; 
  position: relative; 
  min-height: 3rem;
}

.label {
  display: flex;
  justify-content: space-between; 
  align-items: center;
  z-index: 2;
  position: relative;
}

/* Шкалы */
.bar {
  background-color: var(--warn); 
  height: 0.7rem; 
  border-radius: 4px; 
  position: absolute; 
  bottom: 0; 
  left: 0; 
  transition: width 0.3s ease;
}

.dual-bars {
  position: relative;
  height: 1.4rem;
  margin-top: 4px;
  background: rgba(0,0,0,0.05);
  border-radius: 4px;
  overflow: hidden;
}

.bar-raw {
  background-color: var(--accent);
  opacity: 0.6;
  height: 1.4rem; 
  z-index: 1;
}

.bar-cooked {
  height: 0.7rem; 
  background-color: var(--warn);
  z-index: 2;
}

.excess {
  color: var(--error);
  font-weight: bold;
  margin-left: 5px; 
}

.comparison-legend {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  font-size: 0.8rem;
  color: var(--text-second);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}

.dot-raw {
  background-color: #94a3b8;
  opacity: 0.6;
}

.dot-cooked {
  background-color: var(--warn);
}
</style>