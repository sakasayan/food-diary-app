<template>
  <div class="dish-selector">
    <div class="selector-header">
      <h3>{{ mealName }}</h3>
      <button @click="addSearchBlock" class="btn-add">+</button>
    </div>
    <div v-for="(dishInput, index) in dishInputs" :key="index" class="select-block">
      <SearchBlock
        v-model="dishInput.query"
        @select="(dish) => selectDish(dish, index)"
        @update:query="(query) => updateQuery(query, index)"
      />
      <input
        type="number"
        v-model="dishInput.weight"
        min="1"
        class="portion-input"
        placeholder="Вес, гр"
      />
      <button @click="removeSearchBlock(index)" class="btn-remove">❌</button>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import SearchBlock from './SearchBlock.vue';

export default {
  name: 'DishSelector',
  components: { SearchBlock },
  props: {
    mealName: {
      type: String,
      required: true
    },
    selectedDish: {
      type: Object,
      default: null
    }
  },
  emits: ['select', 'clear'],
  setup(props, { emit }) {
    const searchQuery = ref('');
    const showList = ref(false);
    const portionCount = ref(1); // Реактивная переменная для отслеживания количества порций
    const savedDishes = JSON.parse(localStorage.getItem('saved_dishes') || '[]');
    const filteredDishes = computed(() => {
      if (!searchQuery.value) return [];
      const query = searchQuery.value.toLowerCase().trim();
      if (query.length < 2) return [];
      return savedDishes.filter(dish => 
        dish.name.toLowerCase().includes(query) ||
        dish.category.toLowerCase().includes(query)
      ).slice(0, 10);
    });
    function onInput() {
      showList.value = true;
    }
    const dishInputs = ref([ { query: '', weight: null } ]); // Инициализация с одним инпутом
    function addSearchBlock() {
      dishInputs.value.push({ query: '', weight: null }); // Добавление нового блока поиска
    }
    function removeSearchBlock(index) {
      dishInputs.value.splice(index, 1); // Удаление блока по индексу
    }
    function selectDish(dish, index) {
  const weight = dishInputs.value[index].weight || 100; // Вес по умолчанию 100г
  
  // Формируем полный объект блюда с весом
  const dishWithPortion = {
    ...dish,
    portionWeight: weight,
    selectedAt: new Date().toISOString()
  };
  
  // Обновляем локально
  dishInputs.value[index].query = dish.name;
  dishInputs.value[index].weight = weight;
  
  // ⭐ Эмитим событие с полными данными
  emit('select', dishWithPortion);
}
    function updateQuery(query, index) {
      dishInputs.value[index].query = query; // Обновление текста запроса
    }
    function increasePortions() {
      portionCount.value++; // Увеличение количества порций
    }
    function clearSelection() {
      emit('clear');
      searchQuery.value = '';
      portionCount.value = 1; // Сбросить количество порций
    }
    return {
      searchQuery,
      showList,
      filteredDishes,
      dishInputs,
      addSearchBlock,
      removeSearchBlock,      
      updateQuery,
      onInput,
      selectDish,
      clearSelection,
      increasePortions,
      portionCount
    };
  }
}
</script>
<style scoped>
.dish-selector {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 15px;
  transition: all 0.3s ease;
}
.btn-portion {
  background: var(--hover);
  color: white;
  border: none;
  border-radius: 50%;
  padding: 0.5em;
  cursor: pointer;
}
.btn-portion:hover {
  background: var(--warn);
}
.selector-header {
  display: flex;  
  gap: 12px;
  justify-content: space-between;
  align-items: center;
}
.btn-add:hover {
  background: var(--warn);
}
.select-block {
  display: flex;
  margin-bottom: 1vh;
}
.selector-header h3 {
  color: var(--text-main);
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
}
.btn-add {
  background: var(--hover);
  color: white;
  border: none;
  border-radius: 5px;
  padding: 0.5em 1em;
  cursor: pointer;
}
.search-container {
  position: relative;
  width: 100%;
}
.portion-input {
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  margin: 0 1vw;
  width: 20%;
}
.btn-remove {
  background: none;
  border: none;
  color: var(--warn);
  cursor: pointer;
  font-size: 1rem;
}
.dishes-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 100;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  max-height: 300px;
  overflow-y: auto;
  margin-top: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.dish-item {
  padding: 12px 15px;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid var(--border);
}

.dish-item:hover {
  background: rgba(102, 126, 234, 0.1);
}

.dish-item:last-child {
  border-bottom: none;
}

.dish-name {
  font-weight: 600;
  color: var(--text-main);
  font-size: 1rem;
  margin-bottom: 4px;
}

.dish-details {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: var(--text-second);
}

.dish-category {
  background: rgba(0, 0, 0, 0.05);
  padding: 2px 8px;
  border-radius: 4px;
}

.dish-portion {
  font-weight: 600;
  color: var(--warn);
}

.dish-kcal {
  font-weight: 600;
}

.selected-dish {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15px;
  padding: 12px;
  background: rgba(102, 126, 234, 0.08);
  border-radius: 8px;
  border-left: 3px solid var(--warn);
}

.dish-preview {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dish-preview .dish-name {
  font-weight: 700;
  color: var(--text-main);
  font-size: 1.1rem;
}

.dish-preview .dish-portion {
  font-size: 0.95rem;
  color: var(--text-second);
}

.btn-clear {
  background: none;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  cursor: pointer;
  color: var(--text-main);
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-clear:hover {
  background: #ef4444;
  color: white;
  transform: rotate(90deg);
}
</style>