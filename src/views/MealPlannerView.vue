<template>
  <div class="meal-planner">
    <div class="planner-header">
      <h1>Рацион на неделю</h1>
      <div class="header-actions">
         <button @click="clearPlan" class="btn-clear" title="Очистить план">🗑️</button>
      </div>
    </div>
    
    <div class="planner-content">
      <!-- Левая панель: дни недели -->
      <div class="days-panel">
        <div 
          v-for="(day, dayKey) in daysOfWeek" 
          :key="dayKey"
          class="day-card"
          :class="{ active: selectedDay === dayKey }"
        >
          <div class="day-header" @click="selectDay(dayKey)">
            <span class="day-name">{{ day.name }}</span>
            <span class="day-badge" v-if="getDishCount(dayKey) > 0">
              {{ getDishCount(dayKey) }}
            </span>
          </div>
          
          <div v-if="selectedDay === dayKey" class="day-meals">
            <DishSelector
              v-for="meal in meals"
              :key="meal.id"
              :meal-name="meal.name"
              :selected-dish="weeklyPlan[dayKey][meal.id]?.dish"
              @select="(dish) => selectDish(dayKey, meal.id, dish)"
              @clear="() => clearDish(dayKey, meal.id)"
            />
          </div>
        </div>
      </div>
      
      
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'; // ⭐ Импортируем хуки
import DishSelector from '@/components/DishSelector.vue';


export default {
  name: 'MealPlannerView',
  components: { DishSelector},
  
  setup() {
    const selectedDay = ref('monday');
    
    // Дни недели
    const daysOfWeek = ref({
      monday: { name: 'Понедельник', date: null },
      tuesday: { name: 'Вторник', date: null },
      wednesday: { name: 'Среда', date: null },
      thursday: { name: 'Четверг', date: null },
      friday: { name: 'Пятница', date: null },
      saturday: { name: 'Суббота', date: null },
      sunday: { name: 'Воскресенье', date: null }
    });

    // Приемы пищи
    const meals = ref([
      { id: 'breakfast', name: 'Завтрак 🥣' },
      { id: 'lunch', name: 'Обед 🍽️' },
      { id: 'dinner', name: 'Ужин 🍲' },
      { id: 'snack1', name: 'Перекус 1 🍎' },
      { id: 'snack2', name: 'Перекус 2 🥜' }
    ]);

    // ⭐ Пустая структура плана (для инициализации)
    const emptyPlan = {
      monday: { breakfast: { dish: null }, lunch: { dish: null }, dinner: { dish: null }, snack1: { dish: null }, snack2: { dish: null } },
      tuesday: { breakfast: { dish: null }, lunch: { dish: null }, dinner: { dish: null }, snack1: { dish: null }, snack2: { dish: null } },
      wednesday: { breakfast: { dish: null }, lunch: { dish: null }, dinner: { dish: null }, snack1: { dish: null }, snack2: { dish: null } },
      thursday: { breakfast: { dish: null }, lunch: { dish: null }, dinner: { dish: null }, snack1: { dish: null }, snack2: { dish: null } },
      friday: { breakfast: { dish: null }, lunch: { dish: null }, dinner: { dish: null }, snack1: { dish: null }, snack2: { dish: null } },
      saturday: { breakfast: { dish: null }, lunch: { dish: null }, dinner: { dish: null }, snack1: { dish: null }, snack2: { dish: null } },
      sunday: { breakfast: { dish: null }, lunch: { dish: null }, dinner: { dish: null }, snack1: { dish: null }, snack2: { dish: null } }
    };

    // ⭐ Инициализируем план: пробуем загрузить из localStorage, иначе пустой
    const weeklyPlan = ref(JSON.parse(localStorage.getItem('meal_plan') || 'null') || emptyPlan);

    // Устанавливаем даты для дней недели
    const today = new Date();
    Object.keys(daysOfWeek.value).forEach((dayKey, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      daysOfWeek.value[dayKey].date = date;
    });

    // === ФУНКЦИИ ===

    function selectDay(dayKey) {
      selectedDay.value = dayKey;
    }

    function selectDish(dayKey, mealId, dish) {
      weeklyPlan.value[dayKey][mealId].dish = dish;
      // ⭐ Автосохранение сработает через watch
    }

    function clearDish(dayKey, mealId) {
      weeklyPlan.value[dayKey][mealId].dish = null;
      // ⭐ Автосохранение сработает через watch
    }

    function getDishCount(dayKey) {
      return Object.values(weeklyPlan.value[dayKey]).filter(m => m.dish).length;
    }

    function getDayDate(dayKey) {
      const date = daysOfWeek.value[dayKey].date;
      return date ? `${date.getDate()}.${date.getMonth() + 1}` : '';
    }

    function clearPlan() {
      if (confirm('Вы уверены, что хотите очистить весь план?')) {
        // Сбрасываем план
        weeklyPlan.value = JSON.parse(JSON.stringify(emptyPlan));
        // Очищаем localStorage
        localStorage.removeItem('meal_plan');
      }
    }

    // ⭐ === АВТОСОХРАНЕНИЕ И АВТОЗАГРУЗКА ===

    // 1. Автосохранение при любом изменении weeklyPlan
    watch(weeklyPlan, (newPlan) => {
      localStorage.setItem('meal_plan', JSON.stringify(newPlan));
      console.log('💾 План автоматически сохранён');
    }, { deep: true });

    // 2. (Опционально) Явная загрузка при монтировании — уже встроена в ref(), но можно добавить лог
    onMounted(() => {
      const saved = localStorage.getItem('meal_plan');
      if (saved) {
        console.log('📥 План загружен из localStorage');
      }
    });

    return {
      selectedDay,
      daysOfWeek,
      meals,
      weeklyPlan,
      selectDay,
      selectDish,
      clearDish,
      getDishCount,
      getDayDate,
      clearPlan
      // savePlan и loadPlan больше не нужны — всё происходит автоматически
    };
  }
}
</script>

<style scoped>
/* Ваши стили остаются без изменений */
.meal-planner {
  padding: 30px;
  max-width: 1800px;
  margin: 0 auto;
}

.day-actions {
  padding: 10px 15px;
  border-bottom: 1px solid var(--border);
  background: rgba(102, 126, 234, 0.05);
}

.btn-save-day {
  background: var(--hover);
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-save-day:hover {
  background: var(--warn);
}

.change-log {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 350px;
  max-height: 400px;
  background: var(--bg);
  border: 2px solid var(--border);
  border-radius: 12px;
  padding: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  z-index: 1000;
  overflow-y: auto;
}

.change-log h4 {
  margin: 0 0 10px 0;
  color: var(--text-main);
  font-size: 1rem;
}

.change-log ul {
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 300px;
  overflow-y: auto;
}

.change-log li {
  padding: 6px 0;
  border-bottom: 1px solid var(--border);
  font-size: 0.85rem;
  display: flex;
  gap: 8px;
}

.change-log li:last-child {
  border-bottom: none;
}

.change-log li small {
  color: var(--text-second);
  white-space: nowrap;
}

.change-log li.info { color: var(--text-main); }
.change-log li.success { color: #10b981; }
.change-log li.warning { color: #f59e0b; }
.change-log li.error { color: #ef4444; }

.btn-close-log {
  position: absolute;
  top: 8px;
  right: 8px;
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: var(--text-second);
}

.btn-close-log:hover {
  color: var(--text-main);
}

.header-actions {
  display: flex;
  gap: 8px;
}

.btn-save {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-save:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.btn-clear {
  background: var(--bg);
  color: var(--text-main);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-clear:hover {
  background: #ef4444;
  color: white;
  border-color: #ef4444;
}

.meal-planner {
  padding: 30px;
  max-width: 1800px;
  margin: 0 auto;
}

.planner-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 3px solid var(--border);
}

.planner-header h1 {
  color: var(--text-main);
  font-size: 2.2rem;
  font-weight: 700;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn-save,
.btn-load,
.btn-clear {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.2s;
}

.btn-save {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.btn-save:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.btn-load {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-load:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-clear {
  background: var(--bg);
  color: white;
}

.btn-clear:hover {
  background: #dc2626;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.planner-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 30px;
}

.days-panel {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.day-card {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.day-card:hover {
  border-color: var(--hover);
  transform: translateX(5px);
}

.day-card.active {
  border-color: var(--warn);
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.3);
}

.day-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  cursor: pointer;
  transition: background-color 0.2s;
}

.day-header:hover {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

.day-name {
  font-size: 1.1rem;
  font-weight: 600;
}

.day-date {
  font-size: 0.9rem;
  opacity: 0.9;
}

.day-badge {
  background: rgba(255, 255, 255, 0.3);
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 600;
}

.day-meals {
  padding: 15px;
}

.shopping-panel {
  position: sticky;
  top: 30px;
  height: fit-content;
}

@media (max-width: 1200px) {
  .planner-content {
    grid-template-columns: 1fr;
  }
  
  .shopping-panel {
    position: static;
  }
}
</style>