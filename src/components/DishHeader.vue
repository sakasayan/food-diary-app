<template>
  <div class="dish-header">
    <div class="dish-name-block">
      <input 
        v-model="localDish.name" 
        type="text" 
        placeholder="Введите название блюда..." 
        class="title-dish"
      />
    </div>
    <div class="category-block">
      <label for="category">Выберите категорию</label>
      <select v-model="localDish.category" id="category" class="category-select">
        <option v-for="category in categories" :key="category" :value="category">
          {{ category }}
        </option>
      </select>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DishHeader',
  props: {
    dish: Object,
    categories: Array
  },
  computed: {
    localDish: {
      get() {
        return this.dish;
      },
      set(value) {
        this.$emit('update:dish', value);
      }
    }
  }
}
</script>

<style scoped>
.dish-header {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.dish-name-block {
  display: flex;
  flex-direction: column;
}

.title-dish {
  padding: 0.75rem;
  background-color: var(--bg);
  font-style: italic;
  border-radius: 0.5rem;
  border: 1px solid var(--border);
  font-size: 1rem;
  transition: border-color 0.2s;
}

.title-dish:focus {
  outline: none;
  border: 1px solid var(--hover);
}

.category-block {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
}

.category-block label {
  color: var(--text-main);
  font-weight: 600;
  font-size: 1rem;
  margin: 2vh 0;
  white-space: nowrap;
}

.category-block select {
  width: 100%;
  padding: 0.75rem;
  border-radius: 0.5rem;
  color: var(--text-main);
  background-color: var(--bg);
  border: 1px solid var(--border);
}

select option {
  color: var(--text-main);
  font-weight: 600;
}
</style>