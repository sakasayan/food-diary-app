<template>    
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
</template>

<script>
import { ref } from 'vue';
import SearchBlock from './SearchBlock.vue';

export default {
  name: 'SearchItemWeight',
  components: { SearchBlock },
  props: {
    mealName: {
      type: String,
      required: true
    }
  },
  emits: ['select'],
  setup(props, { emit }) {
    const dishInputs = ref([{ query: '', weight: null }]);

    function addSearchBlock() {
      dishInputs.value.push({ query: '', weight: null });
    }

    function removeSearchBlock(index) {
      dishInputs.value.splice(index, 1);
    }

    function selectDish(dish, index) {
      dishInputs.value[index].query = dish.name;
      emit('select', dishInputs.value);
    }

    function updateQuery(query, index) {
      dishInputs.value[index].query = query;
    }

    return {
      dishInputs,
      addSearchBlock,
      removeSearchBlock,      
      updateQuery,
      selectDish
    };
  }
}
</script>

<style scoped>
.select-block {
  display: flex;
  margin-bottom: 1vh;
  align-items: center;
  gap: 8px;
}

.portion-input {
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  width: 20%;
  padding: 0.5rem;
}

.btn-remove {
  background: none;
  border: none;
  color: var(--warn);
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.3rem;
  line-height: 1;
}

.btn-remove:hover {
  opacity: 0.8;
}
</style>