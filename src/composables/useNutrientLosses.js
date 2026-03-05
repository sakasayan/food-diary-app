import { useStore } from 'vuex';

import { 
  NUTRIENT_FIELD_MAP, 
  NUTRIENT_UNITS, 
  NUTRIENT_DISPLAY_NAMES 
} from '@/utils/nutrientConfig';

export function useNutrientLosses() {
  const store = useStore();

  // ⚠️ ДОБАВЬТЕ ЭТУ ПРОВЕРКУ СЮДА
  if (!store) {
    console.error('[useNutrientLosses] Vuex store is not available. Make sure this composable is called within setup().');
    // Возвращаем заглушки, чтобы приложение не падало
    return {
      getNutrientLosses: () => null,
      getNutrientLossesForIngredient: () => ({}),
      formatValue: (val) => val,
      getNutrientDisplayName: (key) => key,
      hasNutrientLosses: () => false
    };
  }

  function getNutrientLosses(fieldPath, method) {
    const nutrientKey = NUTRIENT_FIELD_MAP[fieldPath];
    if (!nutrientKey) return null;
    
    // Безопасный доступ к геттеру
    const getter = store.getters?.getNutrientLosses;
    if (!getter) return { min: 0, max: 0, description: 'Store not ready' };
    
    return getter(nutrientKey, method);
  }

  // Исправлено: используем уникальные ключи для витамина К и калия
  function getNutrientLossesForIngredient(ingredient) {
    if (!ingredient.product || !ingredient.cookingMethod || ingredient.cookingMethod === 'none') {
      return {};
    }

    const losses = {};
    const method = ingredient.cookingMethod;

    // Витамины
    ['b1', 'b2', 'b4', 'b5', 'b6', 'b8', 'b9', 'b12', 'c', 'd', 'a', 'e', 'h', 'k', 'pp'].forEach(vitaminKey => {
      const fieldPath = `vitamins.${vitaminKey === 'k' ? 'k' : vitaminKey}`;
      const lossData = getNutrientLosses(fieldPath, method);
      
      if (lossData && (lossData.min > 0 || lossData.max > 0)) {
        const originalValue = ingredient.product.vitamins[vitaminKey] || 0;
        if (originalValue > 0) {
          const avgLoss = (lossData.min + lossData.max) / 2;
          const finalValue = originalValue * (1 - avgLoss / 100);
          const unit = NUTRIENT_UNITS[fieldPath];
          const displayKey = vitaminKey === 'k' ? 'vit_k' : vitaminKey;
          
          losses[displayKey] = {
            original: formatValue(originalValue, unit),
            final: formatValue(finalValue, unit),
            loss: Math.round(avgLoss * 10) / 10,
            unit: unit
          };
        }
      }
    });

    // Минералы
    ['ca', 'mg', 'na', 'k', 'p', 'cl', 's', 'fe', 'zn', 'i', 'cu', 'mn', 'se', 'f', 'mo', 'co', 'b', 'cr'].forEach(mineralKey => {
      const fieldPath = `minerals.${mineralKey}`;
      const lossData = getNutrientLosses(fieldPath, method);
      
      if (lossData && (lossData.min > 0 || lossData.max > 0)) {
        const originalValue = ingredient.product.minerals[mineralKey] || 0;
        if (originalValue > 0) {
          const avgLoss = (lossData.min + lossData.max) / 2;
          const finalValue = originalValue * (1 - avgLoss / 100);
          const unit = NUTRIENT_UNITS[fieldPath];
          const displayKey = mineralKey === 'k' ? 'min_k' : mineralKey;
          
          losses[displayKey] = {
            original: formatValue(originalValue, unit),
            final: formatValue(finalValue, unit),
            loss: Math.round(avgLoss * 10) / 10,
            unit: unit
          };
        }
      }
    });

    return losses;
  }

  function formatValue(value, unit) {
    const formatted = unit === 'мкг' 
      ? (Math.round(value * 10) / 10) 
      : Math.round(value);
    return `${formatted} ${unit}`;
  }

  function getNutrientDisplayName(key) {
    return NUTRIENT_DISPLAY_NAMES[key] || key.toUpperCase();
  }

  function hasNutrientLosses(ingredient) {
    return ingredient.product && ingredient.cookingMethod !== 'none';
  }

  return {
    getNutrientLosses,
    getNutrientLossesForIngredient,
    formatValue,
    getNutrientDisplayName,
    hasNutrientLosses
  };
}