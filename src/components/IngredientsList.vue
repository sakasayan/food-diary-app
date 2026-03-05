<template>
  <div class="ingredients-block">
    <div class="ingredients-header">
      <h3>Список ингредиентов</h3>
      <button @click="addIngredient" class="btn-add-ingredient">+</button>
    </div>
    
    <div v-if="ingredients.length === 0" class="empty-ingredients">
      Добавьте ингредиенты для создания блюда
    </div>
    
    <IngredientItem 
      v-for="(ingredient, index) in ingredients" 
      :key="index"
      :ingredient="ingredient"
      :index="index"
      :cooking-methods="cookingMethods"
      @product-selected="(p) => handleProductSelect(ingredient, p)"
      @update="updateLosses"
      @remove="() => removeIngredient(index)"
    />
  </div>
</template>

<script>
import IngredientItem from './IngredientItem.vue';

export default {
  name: 'IngredientsList',
  components: { IngredientItem },
  props: {
    ingredients: Array,
    cookingMethods: Array
  },
  emits: ['add', 'remove', 'update', 'product-select'],
  methods: {
    addIngredient() {
      this.$emit('add');
    },
    removeIngredient(index) {
      this.$emit('remove', index);
    },
    handleProductSelect(ingredient, product) {
      this.$emit('product-select', ingredient, product);
    },
    updateLosses(ingredient) {
      this.$emit('update', ingredient);
    }
  }
}
</script>

<style scoped>
.ingredients-block {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.ingredients-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 2px solid var(--border);
}

.ingredients-header h3 {
  color: var(--text-main);
  font-size: 1.2rem;
  font-weight: 600;
}

.btn-add-ingredient {
  background-color: var(--bg);
  color: var(--text-main);
  border: 1px solid var(--border);
  box-shadow: 0 3px 5px var(--border);
  padding: 0.5rem 1rem;
  border-radius: 99px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-add-ingredient:hover {
  background-color: var(--hover);
  transform: scale(1.1);
}

.empty-ingredients {
  text-align: center;
  color: var(--text-main);
  font-size: 1rem;
  font-weight: 300;
  padding: 20px;
  background: var(--bg);
  border-radius: 8px;
}
</style>