import { ref, computed } from 'vue';
import { useStore } from 'vuex';
import { VITAMIN_KEYS, MINERAL_KEYS, MACRO_KEYS } from '@/utils/nutrientConfig';
import { useNutrientLosses } from './useNutrientLosses';

/**
 * Определяет тип тепловой обработки по значениям из CSV
 * @param {number} boilLoss - значение из колонки 'варка'
 * @param {number} privarValue - значение из колонки 'привар'
 * @returns {Object} { type: 'loss'|'absorption'|'none', value: number }
 * 
 */
function parseThermalEffect(boilLoss, privarValue) {
  // 1. Если есть потери при варке — используем их
  if (boilLoss > 0) {
    return { type: 'loss', value: boilLoss };
  }
  
  // 2. Если потерь нет, но есть привар > 100 — это набухание
  if (privarValue > 100) {
    return { 
      type: 'absorption', 
      value: privarValue / 100  // 280 → 2.8 (коэффициент)
    };
  }
  
  // 3. Если привар в диапазоне 0-100 — это тоже потери (альтернативные)
  if (privarValue > 0 && privarValue <= 100) {
    return { type: 'loss', value: privarValue };
  }
  
  // 4. Если всё 0 — нет данных / нетипичный метод
  return { type: 'none', value: 0 };
}
/**
 * Возвращает фиксированный коэффициент воды для продукта
 * Вода = вес сырого продукта × коэффициент (без вычитания 1!)
 * @param {string} productName - название продукта
 * @returns {number} коэффициент воды (2, 3 или 4)
 */
function getWaterFactor(productName) {
  const name = (productName || '').toLowerCase();
  
  // 🍝 Макароны, лапша, вермишель, паста: коэффициент 4
  if (name.includes('макарон') || name.includes('лапш') || name.includes('вермишел') || name.includes('паст')) {
    return 4;
  }
  
  // 🫘 Бобовые: коэффициент 4
  if (name.includes('фасол') || name.includes('горох') || name.includes('нут') || 
      name.includes('чечев') || name.includes('боб') || name.includes('соя')) {
    return 4;
  }
  
  // 🍚 Рис и крупы
  if (name.includes('рис') || name.includes('греч') || name.includes('овсян') || 
      name.includes('пшен') || name.includes('перлов') || name.includes('ячнев') || 
      name.includes('манн') || name.includes('кукурузн')) {
    
    // Жидкая каша или если в названии есть "каша" → коэффициент 4
    if (name.includes('жидк') || name.includes('каш') || name.includes('развар')) {
      return 4;
    }
    // Рассыпчатая каша → коэффициент 2 (или 3, если хотите)
    return 2;
  }
  
  // 🔄 По умолчанию: если не определили — используем 2
  return 2;
}

export function useDishForm() {
  const store = useStore();
  
  const dish = ref({
    name: '',
    category: '',
    ingredients: [],
    totalMechanicalWaste: 0,
    totalThermalWaste: 0,
    recipe: '',
    id: Date.now()
  });

  const categories = ref([
    'Холодные закуски', 'Горячие закуски', 'Салаты', 'Первые(супы)',
    'Вторые горячие блюда. Мясо', 'Вторые горячие блюда. Птица',
    'Вторые горячие блюда. Рыба и морепродукты', 'Гарниры', 'Соусы',
    'Десерты', 'Выпечка', 'Напитки'
  ]);

  const cookingMethods = ref([
    { id: 'boil', name: 'Варка' },
    { id: 'fry', name: 'Жарка' },
    { id: 'stew', name: 'Тушение' },
    { id: 'bake', name: 'Запекание' },
    { id: 'parboil', name: 'Припускание' }
  ]);

  // ⭐ ОБЩИЙ ВЕС СЫРЬЯ — только учитываемые ингредиенты (без isMedium)
  const totalRawWeight = computed(() => {
    return Math.round(
      dish.value.ingredients
        .filter(ing => !ing.isMedium && ing.weight)
        .reduce((sum, ing) => sum + ing.weight, 0)
    );
  });

  // ⭐ ВЕС ПОСЛЕ ОБРАБОТКИ
  const totalWeight = computed(() => {
  const total = dish.value.ingredients.reduce((sum, ing) => {
    if (ing.isMedium || !ing.product || !ing.weight) return sum;

    let cleanWeight = ing.weight;
    
    // Механическая обработка
    cleanWeight *= (1 - (ing.mechanicalWaste || 0) / 100);
    
    // Тепловая обработка
    if (ing.cookingMethod !== 'none') {
      if (ing.isAbsorption && ing.absorptionFactor) {
        // 📈 Набухание: вес × коэффициент
        cleanWeight = cleanWeight * ing.absorptionFactor;
      } else if (ing.thermalWaste > 0) {
        // 📉 Потери: вес × (1 - потери%)
        cleanWeight *= (1 - ing.thermalWaste / 100);
      }
      // Если type === 'none' — вес не меняется
    }
    
    return sum + cleanWeight;
  }, 0);

  return Math.round(
    total * (1 - dish.value.totalMechanicalWaste / 100) * (1 - dish.value.totalThermalWaste / 100)
  );
});

const totalWater = computed(() => {
  return dish.value.ingredients.reduce((sum, ing) => {
    if (!ing.product || !ing.weight || ing.isMedium) return sum;
    
    // Если уже посчитано в updateLosses — используем готовое значение
    if (ing.isAbsorption && ing.waterAbsorption) {
      return sum + ing.waterAbsorption;
    }
    
    // Фоллбэк: считаем на лету (если updateLosses ещё не вызван)
    const methodKey = ing.cookingMethod;
    if (methodKey === 'none') return sum;
    
    const boilLoss = ing.product.thermal_losses?.[methodKey] || 0;
    const privarValue = ing.product.thermal_losses?.privar || 0;
    const effect = parseThermalEffect(boilLoss, privarValue);
    
    if (effect.type === 'absorption') {
      const waterFactor = getWaterFactor(ing.product.name);
      return sum + (ing.weight * waterFactor);  // ⭐ Прямо умножаем, без -1
    }
    
    return sum;
  }, 0);
});



  // ⭐ ПОТЕРИ/ПРИРОСТ
  const totalMassLossPercent = computed(() => {
    if (totalRawWeight.value === 0) return 0;
    
    const hasAbsorption = dish.value.ingredients.some(ing => !ing.isMedium && ing.isAbsorption);
    
    if (hasAbsorption) {
      const gain = ((totalWeight.value - totalRawWeight.value) / totalRawWeight.value) * 100;
      return Math.round(gain * 10) / 10;
    } else {
      const loss = ((totalRawWeight.value - totalWeight.value) / totalRawWeight.value) * 100;
      return Math.round(loss * 10) / 10;
    }
  });

  const portionOutput = computed(() => {
    if (totalWeight.value === 0) return 0;
    const weightAfterPortioning = totalWeight.value * 0.99;
    return Math.round(weightAfterPortioning / 10) * 10;
  });

  // ⭐ НУТРИЕНТЫ С ПОТЕРЯМИ
  const totalNutrients = computed(() => {
    const totals = {
      totalB: 0,
      totalJ: 0,
      totalU: 0,
      totalKcal: 0,
      totalFiber: 0,
      vitamins: {},
      minerals: {},
      macros: {}
    };

    VITAMIN_KEYS.forEach(key => totals.vitamins[key] = 0);
    MINERAL_KEYS.forEach(key => totals.minerals[key] = 0);
    MACRO_KEYS.forEach(key => totals.macros[key] = 0);

    dish.value.ingredients.forEach(ingredient => {
      if (!ingredient.product || !ingredient.weight) return;

      const weightAfterCleaning = ingredient.weight * (1 - (ingredient.mechanicalWaste || 0) / 100);

      if (!ingredient.isMedium) {
        // Макронутриенты с потерями
        const proteinLoss = getNutrientLossPercent(ingredient, 'protein');
        const proteinAfterLoss = ingredient.product.protein * (1 - proteinLoss / 100);
        totals.totalB += (proteinAfterLoss * weightAfterCleaning) / 100;
        totals.macros.protein += (proteinAfterLoss * weightAfterCleaning) / 100;

        const fatLoss = getNutrientLossPercent(ingredient, 'fat');
        const fatAfterLoss = ingredient.product.fat * (1 - fatLoss / 100);
        totals.totalJ += (fatAfterLoss * weightAfterCleaning) / 100;
        totals.macros.fat += (fatAfterLoss * weightAfterCleaning) / 100;

        const carbsLoss = getNutrientLossPercent(ingredient, 'carbs');
        const carbsAfterLoss = ingredient.product.carbs * (1 - carbsLoss / 100);
        totals.totalU += (carbsAfterLoss * weightAfterCleaning) / 100;
        totals.macros.carbs += (carbsAfterLoss * weightAfterCleaning) / 100;

        const fiberLoss = getNutrientLossPercent(ingredient, 'fiber');
        const fiberAfterLoss = ingredient.product.fiber * (1 - fiberLoss / 100);
        totals.totalFiber += (fiberAfterLoss * weightAfterCleaning) / 100;
        totals.macros.fiber += (fiberAfterLoss * weightAfterCleaning) / 100;

        // ⭐ КАЛОРИИ: считаем от БЖУ с потерями и добавляем в macros.kcal
        const kcalFromMacros = (proteinAfterLoss * 4) + (fatAfterLoss * 9) + (carbsAfterLoss * 4);
        const kcalValue = kcalFromMacros * weightAfterCleaning / 100;
        
        totals.totalKcal += kcalValue;
        totals.macros.kcal += kcalValue;  // ⭐ КЛЮЧЕВОЕ: добавляем в macros для отображения %

        // Витамины с потерями
        VITAMIN_KEYS.forEach(key => {
          const originalValue = ingredient.product.vitamins?.[key] || 0;
          if (originalValue > 0) {
            const lossPercent = getNutrientLossPercent(ingredient, `vitamins.${key}`);
            const valueAfterLoss = originalValue * (1 - lossPercent / 100);
            totals.vitamins[key] += (valueAfterLoss * weightAfterCleaning) / 100;
          }
        });

        // Минералы с потерями
        MINERAL_KEYS.forEach(key => {
          const originalValue = ingredient.product.minerals?.[key] || 0;
          if (originalValue > 0) {
            const lossPercent = getNutrientLossPercent(ingredient, `minerals.${key}`);
            const valueAfterLoss = originalValue * (1 - lossPercent / 100);
            totals.minerals[key] += (valueAfterLoss * weightAfterCleaning) / 100;
          }
        });
      }
      
      // Тех. среды — только витамины/минералы без потерь
      if (ingredient.isMedium) {
        VITAMIN_KEYS.forEach(key => {
          const value = ingredient.product.vitamins?.[key] || 0;
          if (value > 0) totals.vitamins[key] += (value * ingredient.weight) / 100;
        });
        MINERAL_KEYS.forEach(key => {
          const value = ingredient.product.minerals?.[key] || 0;
          if (value > 0) totals.minerals[key] += (value * ingredient.weight) / 100;
        });
      }
    });

    // Округление
    totals.totalB = Math.round(totals.totalB * 10) / 10;
    totals.totalJ = Math.round(totals.totalJ * 10) / 10;
    totals.totalU = Math.round(totals.totalU * 10) / 10;
    totals.totalKcal = Math.round(totals.totalKcal);  // Калории — целое число
    totals.totalFiber = Math.round(totals.totalFiber * 10) / 10;

    Object.keys(totals.vitamins).forEach(key => {
      totals.vitamins[key] = Math.round(totals.vitamins[key] * 100) / 100;
    });
    Object.keys(totals.minerals).forEach(key => {
      totals.minerals[key] = Math.round(totals.minerals[key] * 100) / 100;
    });
    Object.keys(totals.macros).forEach(key => {
      // ⭐ Калории округляем до целых, остальное — до 2 знаков
      totals.macros[key] = key === 'kcal' 
        ? Math.round(totals.macros[key]) 
        : Math.round(totals.macros[key] * 100) / 100;
    });

    return totals;
  });

  // ⭐ RAW НУТРИЕНТЫ — без потерь от термообработки (для сравнения "до")
  const rawNutrients = computed(() => {
    const totals = {
      vitamins: {},
      minerals: {},
      macros: {}
    };

    VITAMIN_KEYS.forEach(key => totals.vitamins[key] = 0);
    MINERAL_KEYS.forEach(key => totals.minerals[key] = 0);
    MACRO_KEYS.forEach(key => totals.macros[key] = 0);

    dish.value.ingredients.forEach(ingredient => {
      if (!ingredient.product || !ingredient.weight) return;

      const weightAfterCleaning = ingredient.weight * (1 - (ingredient.mechanicalWaste || 0) / 100);

      if (!ingredient.isMedium) {
        // Макронутриенты БЕЗ потерь
        totals.macros.protein += (ingredient.product.protein * weightAfterCleaning) / 100;
        totals.macros.fat += (ingredient.product.fat * weightAfterCleaning) / 100;
        totals.macros.carbs += (ingredient.product.carbs * weightAfterCleaning) / 100;
        totals.macros.fiber += (ingredient.product.fiber * weightAfterCleaning) / 100;
        
        // ⭐ КАЛОРИИ БЕЗ потерь (для сравнения "до")
        const kcalRaw = ((ingredient.product.protein * 4) + 
                        (ingredient.product.fat * 9) + 
                        (ingredient.product.carbs * 4)) * weightAfterCleaning / 100;
        totals.macros.kcal += kcalRaw;
      }

      // Витамины/минералы БЕЗ потерь
      VITAMIN_KEYS.forEach(key => {
        const value = ingredient.product.vitamins?.[key] || 0;
        if (value > 0) totals.vitamins[key] += (value * weightAfterCleaning) / 100;
      });

      MINERAL_KEYS.forEach(key => {
        const value = ingredient.product.minerals?.[key] || 0;
        if (value > 0) totals.minerals[key] += (value * weightAfterCleaning) / 100;
      });
    });

    // Округление
    Object.keys(totals.vitamins).forEach(key => {
      totals.vitamins[key] = Math.round(totals.vitamins[key] * 100) / 100;
    });
    Object.keys(totals.minerals).forEach(key => {
      totals.minerals[key] = Math.round(totals.minerals[key] * 100) / 100;
    });
    Object.keys(totals.macros).forEach(key => {
      totals.macros[key] = key === 'kcal' 
        ? Math.round(totals.macros[key]) 
        : Math.round(totals.macros[key] * 100) / 100;
    });

    return totals;
  });

  const canSave = computed(() => {
    const hasValidIngredients = dish.value.ingredients.some(i => !i.isMedium && i.product && i.weight > 0);
    return dish.value.name && hasValidIngredients;
  });

  function addIngredient() {
    dish.value.ingredients.push({
      product: null,
      weight: null,
      wasteType: 'raw',
      cookingMethod: 'none',
      mechanicalWaste: 0,
      thermalWaste: 0,
      warning: '',
      showNutrientDetails: false,
      isMedium: false
    });
  }

  function removeIngredient(index) {
    dish.value.ingredients.splice(index, 1);
  }

function updateLosses(ingredient) {
  if (!ingredient.product) return;

  if (ingredient.isMedium) {
    ingredient.mechanicalWaste = 0;
    ingredient.thermalWaste = 0;
    ingredient.isAbsorption = false;
    ingredient.absorptionFactor = null;
    ingredient.waterAbsorption = 0;
    ingredient.warning = 'Не влияет на вес и БЖУ';
    return;
  }

  ingredient.mechanicalWaste = ingredient.wasteType === 'semi-finished' 
    ? 0 
    : (ingredient.product.mo_losses || 0);
  
  ingredient.thermalWaste = 0;
  ingredient.isAbsorption = false;
  ingredient.absorptionFactor = null;
  ingredient.waterAbsorption = 0;
  ingredient.warning = '';

  if (ingredient.cookingMethod !== 'none') {
    const methodKey = ingredient.cookingMethod;
    const boilLoss = ingredient.product.thermal_losses?.[methodKey] || 0;
    const privarValue = ingredient.product.thermal_losses?.privar || 0;
    const effect = parseThermalEffect(boilLoss, privarValue);
    
    if (effect.type === 'absorption') {
      ingredient.isAbsorption = true;
      ingredient.absorptionFactor = effect.value;  // коэффициент увеличения веса (из privar)
      
      // ⭐ Считаем воду: вес × ФИКСИРОВАННЫЙ коэффициент (БЕЗ -1!)
      const waterFactor = getWaterFactor(ingredient.product.name);
      ingredient.waterAbsorption = ingredient.weight ? ingredient.weight * waterFactor : 0;
      
      ingredient.warning = `Набухание ×${effect.value.toFixed(1)} (+${Math.round(ingredient.waterAbsorption)}г воды)`;
    } 
    else if (effect.type === 'loss') {
      ingredient.thermalWaste = effect.value;
      ingredient.warning = `Потери ${effect.value}%`;
    } 
    else {
      ingredient.warning = 'Нет данных по потерям для этого способа';
    }
  }
}

  const { getNutrientLosses } = useNutrientLosses(store);

  function getNutrientLossPercent(ingredient, fieldPath) {
    if (!ingredient.product || !ingredient.cookingMethod || ingredient.cookingMethod === 'none') {
      return 0;
    }
    const lossData = getNutrientLosses(fieldPath, ingredient.cookingMethod);
    return lossData ? (lossData.min + lossData.max) / 2 : 0;
  }

  return {
    dish,
    categories,
    cookingMethods,
    totalRawWeight,
    totalWeight,
    totalWater,
    totalMassLossPercent,
    portionOutput,
    totalNutrients,
    rawNutrients,
    canSave,
    addIngredient,
    removeIngredient,
    updateLosses,
    getNutrientLossPercent
  };
}