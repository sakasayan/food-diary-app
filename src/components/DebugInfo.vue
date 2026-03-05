<template>
⭐ КНОПКА ВКЛЮЧЕНИЯ ОТЛАДКИ
        <button @click="debugMode = !debugMode" class="btn-debug">
          {{ debugMode ? '🔒 Скрыть отладку' : '🔍 Показать отладку' }}
        </button>
            <button @click="checkStoreData" class="btn-debug">
      📊 Проверить store
    </button>

    <div v-if="storeDebugInfo" class="debug-panel">
      <pre>{{ storeDebugInfo }}</pre>
    </div>
        <!-- ⭐ ПАНЕЛЬ ОТЛАДКИ -->
        <div v-if="debugMode" class="debug-panel">
          <h4>📊 Промежуточные данные</h4>
          
          <div class="debug-section">
            <h5>Ингредиенты</h5>
            <pre>{{ debugIngredients }}</pre>
          </div>
          
          <div class="debug-section">
            <h5>Сырые нутриенты (до обработки)</h5>
            <pre>{{ rawNutrients }}</pre>
          </div>
          
          <div class="debug-section">
            <h5>Итоговые нутриенты (после обработки)</h5>
            <pre>{{ totalNutrients }}</pre>
          </div>
          
          <!-- ⭐ НОВЫЙ БЛОК: Потери из CSV -->
          <!-- В секции debug-panel, после других блоков -->
<div class="debug-section">
  <h5>
    🗂️ Потери из CSV 
    <span :class="storeLoaded ? 'badge-ok' : 'badge-error'">
      {{ storeLoaded ? '✅ Загружено' : '❌ Не загружено' }}
    </span>
  </h5>
  
  <div v-if="!storeLoaded" class="debug-empty">
    ⚠️ Данные о потерях ещё не загружены из nutrient_losses.csv!<br>
    Проверьте, что вызван action <code>loadNutrientLosses</code> при старте приложения.
  </div>
  
  <div v-else-if="debugLossesSource.length === 0" class="debug-empty">
    Нет потерь >0% для текущих ингредиентов/методов.<br>
    <small>Попробуйте выбрать ингредиент с методом "Варка" или "Жарка".</small>
  </div>
  
  <div v-else>
    <div v-for="loss in debugLossesSource" :key="loss.fieldPath" class="debug-item">
      <strong>{{ loss.nutrientName }}</strong> 
      <small class="debug-key">[{{ loss.storeKey }}]</small>
      <ul>
        <li>МО: {{ loss.mo.min }}–{{ loss.mo.max }}%</li>
        <li v-if="loss.cookingMethod">
          {{ getMethodName(loss.cookingMethod) }}: 
          {{ loss.methodLoss.min }}–{{ loss.methodLoss.max }}%
          <span v-if="loss.methodLoss?.description" class="debug-desc">
            — {{ loss.methodLoss.description }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</div>
          
          <div class="debug-section">
            <h5>Расчёт потерь по ингредиентам</h5>
            <div v-for="calc in debugCalculations" :key="calc.index" class="debug-item">
              <strong>{{ calc.name }}</strong> ({{ calc.weight }} г, метод: {{ calc.method }})
              <ul>
                <li>После чистки: {{ calc.afterCleaning }} г</li>
                <li v-if="calc.isAbsorption">📈 Набухание ×{{ calc.absorptionFactor }}</li>
                <li v-else-if="calc.thermalLoss > 0">📉 Потери ТО: {{ calc.thermalLoss }}%</li>
                <li>Финальный вес: {{ calc.finalWeight }} г</li>
                <li>БЖУ после потерь: Б {{ calc.proteinAfter }} г, Ж {{ calc.fatAfter }} г, У {{ calc.carbsAfter }} г</li>
              </ul>
            </div>
          </div>
        </div>

</template>