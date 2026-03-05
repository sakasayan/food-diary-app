<template>
  <div class="select-modal">
    <div class="wrap">
      <div class="meal-block">
        <DishHeader 
          :dish="dish" 
          :categories="categories"
          @update:dish="dish = $event"
        />
        
        <IngredientsList 
          :ingredients="dish.ingredients"
          :cooking-methods="cookingMethods"
          @add="addIngredient"
          @remove="removeIngredient"
          @update="updateLosses"
          @product-select="handleProductSelect"
        />

        <!-- ⭐ НОВОЕ ПОЛЕ: Алгоритм приготовления -->
        <div class="recipe-algorithm-block">
          <label for="algorithm" class="algorithm-label">
            📝 Алгоритм приготовления
          </label>
          <textarea
            id="algorithm"
            v-model="dish.recipe"
            class="algorithm-textarea"
            placeholder="Опишите пошагово, как приготовить это блюдо...&#10;Например:&#10;1. Вскипятить воду&#10;2. Добавить соль&#10;3. Отварить макароны 7 минут&#10;4. Слить воду, добавить масло"
            rows="5"
          ></textarea>
          <small class="algorithm-hint">Необязательное поле. Поможет воспроизвести блюдо позже.</small>
        </div>
        
        <SummaryInfo 
          :total-raw-weight="totalRawWeight"
          :total-weight="totalWeight"
          :total-mass-loss-percent="totalMassLossPercent"
          :portion-output="portionOutput"
        />

               
        <div v-if="dish.ingredients.length > 0" class="nutrients-summary-block">
          <NutritionSummary 
            :total-nutrients="totalNutrients" 
            :raw-nutrients="rawNutrients"
            :user-weight="55"  
          />
        </div>       
        
        <SaveButton 
          :can-save="canSave"
          @save="saveDish"
          @close="$emit('close')"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { computed, ref, watch, onMounted } from 'vue';
import { useStore } from 'vuex';
import { useDishForm } from '@/composables/useDishForm';
// ⭐ ДОБАВЛЕНО: импорт ключей нутриентов
import { NUTRIENT_FIELD_MAP, NUTRIENT_DISPLAY_NAMES, VITAMIN_KEYS, MINERAL_KEYS, MACRO_KEYS } from '@/utils/nutrientConfig';
import DishHeader from '@/components/DishHeader.vue';
import IngredientsList from '@/components/IngredientsList.vue';
import SummaryInfo from '@/components/SummaryInfo.vue';
import NutritionSummary from '@/components/NutritionSummary.vue';
import SaveButton from '@/components/SaveButton.vue';

export default {
  name: 'CreateDish',
  components: {
    DishHeader,
    IngredientsList,
    SummaryInfo,
    NutritionSummary,
    SaveButton
  },
  emits: ['close', 'dish-created'],
  setup(props, { emit }) {
    const store = useStore();
    const storeDebugInfo = ref(null);
    function checkStoreData() {
      storeDebugInfo.value = {
        productsLoaded: store.state.products?.length || 0,
        lossesLoaded: Object.keys(store.state.nutrientLosses || {}).length,
        sampleLoss: store.getters?.getNutrientLosses?.('c', 'boil'),
        sampleProtein: store.getters?.getNutrientLosses?.('Белки', 'boil')
      };
      console.log('📊 Store debug:', storeDebugInfo.value);
    }

     // ⭐ Загружаем данные при монтировании компонента
    onMounted(() => {
      if (dish.value.name) {
        const draft = sessionStorage.getItem(`draft_recipe_${dish.value.name}`);
        if (draft && !dish.value.recipe) {
          dish.value.recipe = draft;
        }
      }
      if (!store.state.nutrientLosses || Object.keys(store.state.nutrientLosses).length === 0) {
        console.log('📥 Загружаем данные о потерях...');
        store.dispatch('loadNutrientLosses');
      }
    });
    const {
      dish,
      categories,
      cookingMethods,
      totalRawWeight,
      totalWeight,
      totalMassLossPercent,
      portionOutput,
      totalNutrients,
      rawNutrients,
      canSave,
      addIngredient,
      removeIngredient,
      updateLosses
    } = useDishForm();

    const debugMode = ref(false);

    function getMethodName(methodId) {
      const method = cookingMethods.value.find(m => m.id === methodId);
      return method ? method.name : methodId;
    }

    const debugIngredients = computed(() => {
      return dish.value.ingredients.map((ing, i) => ({
        index: i + 1,
        name: ing.product?.name || '—',
        weight: ing.weight,
        isMedium: ing.isMedium,
        wasteType: ing.wasteType,
        cookingMethod: ing.cookingMethod,
        mechanicalWaste: ing.mechanicalWaste,
        thermalWaste: ing.thermalWaste,
        isAbsorption: ing.isAbsorption
      }));
    });

    // ⭐ ИСПРАВЛЕНО: теперь VITAMIN_KEYS, MINERAL_KEYS, MACRO_KEYS определены
    const debugLossesSource = computed(() => {
      const losses = [];
      const seenKeys = new Set();
      
      const storeLoaded = store.state?.nutrientLosses && Object.keys(store.state.nutrientLosses).length > 0;
      
      dish.value.ingredients.forEach(ingredient => {
        if (!ingredient.product || ingredient.isMedium) return;
        
        const nutrientFieldPaths = [
          ...VITAMIN_KEYS.map(k => `vitamins.${k}`),
          ...MINERAL_KEYS.map(k => `minerals.${k}`),
          ...MACRO_KEYS
        ];
        
        nutrientFieldPaths.forEach(fieldPath => {
          const storeKey = NUTRIENT_FIELD_MAP[fieldPath];
          if (!storeKey) return;
          
          const lossData = store.getters?.getNutrientLosses?.(storeKey, ingredient.cookingMethod);
          
          if (lossData && !seenKeys.has(fieldPath) && (lossData.min > 0 || lossData.max > 0)) {
            seenKeys.add(fieldPath);
            
            const shortKey = fieldPath.includes('.') ? fieldPath.split('.')[1] : fieldPath;
            
            losses.push({
              fieldPath,
              storeKey,
              nutrientName: NUTRIENT_DISPLAY_NAMES[shortKey] || storeKey,
              mo: store.getters?.getNutrientLosses?.(storeKey, 'mo') || { min: 0, max: 0 },
              cookingMethod: ingredient.cookingMethod !== 'none' ? ingredient.cookingMethod : null,
              methodLoss: ingredient.cookingMethod !== 'none' ? lossData : null,
              storeLoaded
            });
          }
        });
      });
      
      return losses.slice(0, 30);
    });

const debugCalculations = computed(() => {
  return dish.value.ingredients
    .filter(ing => ing.product && ing.weight && !ing.isMedium)
    .map((ing, index) => {
      const weightAfterCleaning = ing.weight * (1 - (ing.mechanicalWaste || 0) / 100);
      
      let finalWeight = weightAfterCleaning;
      let absorptionFactor = null;
      
      if (ing.cookingMethod !== 'none' && (ing.thermalWaste || ing.isAbsorption)) {
        if (ing.isAbsorption && ing.absorptionFactor) {
          absorptionFactor = ing.absorptionFactor;
          finalWeight = weightAfterCleaning * absorptionFactor;
        } else if (ing.thermalWaste > 0) {
          finalWeight = weightAfterCleaning * (1 - ing.thermalWaste / 100);
        }
      }
      
      const proteinLoss = getNutrientLossPercentForDebug(ing);
      const fatLoss = getNutrientLossPercentForDebug(ing);
      const carbsLoss = getNutrientLossPercentForDebug(ing);
      
      return {
        index: index + 1,
        name: ing.product.name,
        weight: ing.weight,
        method: ing.cookingMethod === 'none' ? 'без обработки' : getMethodName(ing.cookingMethod),
        afterCleaning: Math.round(weightAfterCleaning * 10) / 10,
        isAbsorption: ing.isAbsorption,
        absorptionFactor: absorptionFactor ? absorptionFactor.toFixed(2) : null,
        thermalLoss: ing.isAbsorption ? null : ing.thermalWaste,
        finalWeight: Math.round(finalWeight * 10) / 10,
        // ⭐ ДОБАВЛЯЕМ ВОДУ
        waterAbsorption: ing.waterAbsorption ? Math.round(ing.waterAbsorption) : 0,
        proteinAfter: Math.round((ing.product.protein * (1 - proteinLoss/100) * weightAfterCleaning / 100) * 10) / 10,
        fatAfter: Math.round((ing.product.fat * (1 - fatLoss/100) * weightAfterCleaning / 100) * 10) / 10,
        carbsAfter: Math.round((ing.product.carbs * (1 - carbsLoss/100) * weightAfterCleaning / 100) * 10) / 10
      };
    });
});

    function getNutrientLossPercentForDebug(ingredient) {
      if (!ingredient.product || !ingredient.cookingMethod || ingredient.cookingMethod === 'none') {
        return 0;
      }
      const losses = ingredient.product.thermal_losses?.[ingredient.cookingMethod];
      if (!losses) return 0;
      return (losses.min + losses.max) / 2;
    }

    function handleProductSelect(ingredient, product) {
      ingredient.product = product;
      updateLosses(ingredient);
    }
    

    async function saveDish() {
  const dishToSave = {
    ...dish.value,
    totalRawWeight: totalRawWeight.value,
    totalWeight: totalWeight.value,
    totalMassLossPercent: totalMassLossPercent.value,
    portionOutput: portionOutput.value,
    nutrients: totalNutrients.value,
    createdAt: new Date().toISOString()
  };

  // 1. Сохраняем локально (всегда)
  const savedDishes = JSON.parse(localStorage.getItem('saved_dishes') || '[]');
  savedDishes.push(dishToSave);
  localStorage.setItem('saved_dishes', JSON.stringify(savedDishes));

  // 2. Отправляем на сервер
  const serverSuccess = await sendCalculationToServer();
  
  // 3. ✅ Если сервер ответил успешно — очищаем форму
  if (serverSuccess) {
    resetForm();
  }

  emit('dish-created', dishToSave);
  emit('close');
}

async function sendCalculationToServer() {
  const token = localStorage.getItem('token');
  if (!token) return true;  // ✅ Если не авторизован — считаем "успехом", чтобы не блокировать сохранение локально
  
  try {
    const payload = {
      dishName: dish.value.name,
      category: dish.value.category,
      algorithm: dish.value.recipe || '',
      totalWeight: totalWeight.value,
      totalRawWeight: totalRawWeight.value,
      nutrients: {
        totalKcal: totalNutrients.value.totalKcal,
        totalB: totalNutrients.value.totalB,
        totalJ: totalNutrients.value.totalJ,
        totalU: totalNutrients.value.totalU,
        totalFiber: totalNutrients.value.totalFiber,
        vitamins: totalNutrients.value.vitamins,
        minerals: totalNutrients.value.minerals
      },
      ingredients: dish.value.ingredients
        .filter(ing => ing.product && ing.weight)
        .map(ing => ({
          name: ing.product.name,
          weight: ing.weight,
          cookingMethod: ing.cookingMethod,
          thermalWaste: ing.thermalWaste,
          isAbsorption: ing.isAbsorption
        }))
    };
    
    const response = await fetch('/api/dishes/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
    
    const result = await response.json();
    
    // ✅ Возвращаем true, если сервер ответил успешно
    if (response.ok && result.success) {
      console.log('✅ Блюдо сохранено на сервере, recipeId:', result.recipeId);
      return true;
    } else {
      console.warn('⚠️ Сервер принял данные, но вернул предупреждение');
      return true;  // Всё равно считаем успехом, чтобы не блокировать UI
    }
  } catch (e) {
    console.error('❌ Ошибка отправки на сервер:', e.message);
    return false;  // ❌ Ошибка сети — не очищаем форму, чтобы пользователь не потерял данные
  }
}

    if (process.env.NODE_ENV === 'development') {
      watch([totalNutrients, totalRawWeight, totalWeight, dish, debugLossesSource], () => {
        console.group('🧮 [DEBUG] Nutrition Calculation');
        console.log('📦 Raw weight:', totalRawWeight.value, 'g');
        console.log('🍽️ Final weight:', totalWeight.value, 'g');
        console.log('🥗 Ingredients count:', dish.value.ingredients.length);
        console.log('🔬 Macros (after):', totalNutrients.value?.macros);
        console.log('🧪 Vitamins (after):', totalNutrients.value?.vitamins);
        console.log('🧂 Minerals (after):', totalNutrients.value?.minerals);
        console.log('📊 Raw nutrients (before):', rawNutrients.value);
        console.log('🗂️ Losses from CSV:', debugLossesSource.value);
        console.groupEnd();
      }, { immediate: true, deep: true });
    }
// ⭐ === АВТО-СОХРАНЕНИЕ ЧЕРНОВИКА РЕЦЕПТА ===

// 1. Сохраняем текст рецепта при каждом изменении
watch(() => dish.value.recipe, (newVal) => {
  // Сохраняем только если есть название блюда и текст
  if (dish.value.name && newVal) {
    const key = `draft_recipe_${dish.value.name}`;
    sessionStorage.setItem(key, newVal);
  }
}, { deep: true });

// 2. Восстанавливаем/очищаем черновик при смене названия блюда
watch(() => dish.value.name, (newName, oldName) => {
  if (newName && newName !== oldName) {
    // Удаляем старый черновик
    if (oldName) {
      sessionStorage.removeItem(`draft_recipe_${oldName}`);
    }
    // Восстанавливаем новый, если есть и поле пустое
    const draft = sessionStorage.getItem(`draft_recipe_${newName}`);
    if (draft && !dish.value.recipe) {
      dish.value.recipe = draft;
    }
  }
});
function resetForm() {
  // Сбрасываем основные поля блюда
  dish.value = {
    name: '',
    category: '',
    recipe: '',
    ingredients: [],
    totalMechanicalWaste: 0,
    totalThermalWaste: 0,
    id: Date.now()  // Новый ID для следующего блюда
  };
  
  // Очищаем черновик рецепта из sessionStorage
  if (dish.value.name) {
    sessionStorage.removeItem(`draft_recipe_${dish.value.name}`);
  }
  
  console.log('🧹 Форма очищена');
}
    return {
      dish,
      categories,
      cookingMethods,
      totalRawWeight,
      totalWeight,
      totalMassLossPercent,
      portionOutput,
      totalNutrients,
      rawNutrients,
      canSave,
      addIngredient,
      removeIngredient,
      updateLosses,
      handleProductSelect,
      saveDish,
      resetForm,
      storeDebugInfo,
      checkStoreData,
      debugMode,
      debugIngredients,
      debugCalculations,
      debugLossesSource,
      getMethodName,
      storeLoaded: computed(() => !!(store.state?.nutrientLosses && Object.keys(store.state.nutrientLosses).length > 0))
    };
  }
}
</script>

<style scoped>
.btn-debug {
  background: var(--hover);
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  font-size: 0.9rem;
  margin: 1rem 0;
  transition: background 0.2s;
}

.recipe-algorithm-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: var(--bg);
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid var(--border);
}

.algorithm-label {
  font-weight: 600;
  color: var(--text-main);
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.algorithm-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background: var(--bg);
  color: var(--text-main);
  font-size: 0.95rem;
  line-height: 1.5;
  resize: vertical;
  min-height: 100px;
  transition: border-color 0.2s;
  font-family: inherit;
}

.algorithm-textarea:focus {
  outline: none;
  border-color: var(--hover);
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.algorithm-textarea::placeholder {
  color: var(--text-second);
  opacity: 0.7;
  white-space: pre-line; /* Чтобы переносы строк в placeholder работали */
}

.algorithm-hint {
  font-size: 0.8rem;
  color: var(--text-second);
  font-style: italic;
}
.badge-ok {
  background: #22c55e;
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  margin-left: 0.5rem;
}
.badge-error {
  background: #ef4444;
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  margin-left: 0.5rem;
}
.debug-empty {
  color: #94a3b8;
  font-style: italic;
  padding: 0.75rem;
  background: #334155;
  border-radius: 4px;
  margin: 0.5rem 0;
}
.debug-empty code {
  background: #1e293b;
  padding: 2px 4px;
  border-radius: 3px;
  font-family: monospace;
}
.btn-debug:hover {
  background: var(--warn);
}
.debug-panel {
  background: #1e293b;
  color: #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem 0;
  font-family: monospace;
  font-size: 0.8rem;
  max-height: 60vh; /* ⭐ Увеличили высоту для нового блока */
  overflow-y: auto;
}
.select-modal {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 1vh 0;   
}
.debug-panel h4 {
  margin: 0 0 1rem 0;
  color: #94a3b8;
}
.debug-section {
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #334155;
  padding-bottom: 1rem;
}
.debug-section:last-child {
  border-bottom: none;
}
.debug-section h5 {
  margin: 0 0 0.5rem 0;
  color: #cbd5e1;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.debug-panel pre {
  background: #0f172a;
  padding: 0.75rem;
  border-radius: 4px;
  overflow-x: auto;
  white-space: pre-wrap;
  margin: 0;
}
.debug-item {
  background: #334155;
  padding: 0.75rem;
  border-radius: 4px;
  margin: 0.5rem 0;
}
.debug-item strong {
  color: #60a5fa;
}
.debug-key {
  color: #94a3b8;
  margin-left: 0.5rem;
  font-family: monospace;
}
.debug-desc {
  display: block;
  color: #fbbf24;
  font-style: italic;
  margin-top: 0.25rem;
}
.debug-empty {
  color: #94a3b8;
  font-style: italic;
  padding: 0.5rem;
}
.debug-item ul {
  margin: 0.5rem 0 0 0;
  padding-left: 1.25rem;
  color: #94a3b8;
}
.debug-item li {
  margin: 0.25rem 0;
}
.wrap {
  height: 82vh;
  overflow-y: auto;
  background: var(--bg);
  padding: 1rem;  
  border-radius: 0.75rem;
  box-shadow: 0 5px 7px var(--hover);
  width: 90%;
  max-width: 1000px;
}
.meal-block {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>