<!-- components/NutrientVisualizer.vue -->
<template>
  <div class="nutrient-visualization">
    <div class="nutrient-visualization-header">
      <span>Потери витаминов и минералов</span>
      <button @click="toggleDetails" class="btn-toggle">
        {{ showDetails ? 'Скрыть' : 'Подробнее' }}
      </button>
    </div>
    
    <div v-if="showDetails" class="nutrient-bars-container">
      <div v-for="(nutrient, key) in nutrientLosses" :key="key" class="nutrient-bar-item">
        <div class="nutrient-bar-header">
          <span class="nutrient-name">{{ getDisplayName(key) }}</span>
          <div class="nutrient-values">
            <span class="original-value">{{ nutrient.original }}</span>
            <span class="arrow">→</span>
            <span class="final-value">{{ nutrient.final }}</span>
            <span class="loss-percent">(-{{ nutrient.loss }}%)</span>
          </div>
        </div>
        <div class="nutrient-bar">
          <div class="nutrient-bar-original" :style="{ width: '100%' }"></div>
          <div class="nutrient-bar-loss" :style="{ width: nutrient.loss + '%' }"></div>
          <div class="nutrient-bar-final" :style="{ width: (100 - nutrient.loss) + '%' }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import { useNutrientLosses } from '@/composables/useNutrientLosses';

export default {
  name: 'NutrientVisualizer',
  props: {
    ingredient: Object
  },
  setup(props) {
    const { getNutrientLossesForIngredient, getNutrientDisplayName } = useNutrientLosses();
    const showDetails = ref(false);

    const nutrientLosses = computed(() => {
      return getNutrientLossesForIngredient(props.ingredient);
    });

    function toggleDetails() {
      showDetails.value = !showDetails.value;
    }

    function getDisplayName(key) {
      return getNutrientDisplayName(key);
    }

    return {
      showDetails,
      nutrientLosses,
      toggleDetails,
      getDisplayName
    };
  }
}
</script>

<style scoped>
.nutrient-visualization {
  margin-top: 15px;
  padding: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  color: white;
}

.nutrient-visualization-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  font-size: 1.1rem;
  margin-bottom: 12px;
}

.btn-toggle {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 6px 12px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.9rem;
  color: white;
  transition: all 0.3s ease;
}

.btn-toggle:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.nutrient-bars-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 12px;
}

.nutrient-bar-item {
  background: rgba(255, 255, 255, 0.1);
  padding: 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.nutrient-bar-item:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateX(5px);
}

.nutrient-bar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.nutrient-name {
  font-weight: 600;
  font-size: 0.95rem;
}

.nutrient-values {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}

.original-value {
  color: #4ade80;
  font-weight: 700;
  font-size: 1rem;
}

.arrow {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.2rem;
}

.final-value {
  color: #f87171;
  font-weight: 700;
  font-size: 1rem;
}

.loss-percent {
  color: #fbbf24;
  font-weight: 600;
  font-size: 0.9rem;
}

.nutrient-bar {
  position: relative;
  height: 24px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);
}

.nutrient-bar-original {
  position: absolute;
  height: 100%;
  background: linear-gradient(90deg, #4ade80 0%, #22c55e 100%);
  opacity: 0.3;
  z-index: 1;
}

.nutrient-bar-loss {
  position: absolute;
  height: 100%;
  background: linear-gradient(90deg, #f87171 0%, #ef4444 100%);
  right: 0;
  z-index: 2;
}

.nutrient-bar-final {
  position: absolute;
  height: 100%;
  background: linear-gradient(90deg, #4ade80 0%, #22c55e 100%);
  z-index: 3;
}
</style>