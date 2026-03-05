<template>
  <div class="btn_fixed">
    <button 
      @click="$emit('click')"
      class="btn-add"
    >
      <Plus size="20" /> 
    </button>
  </div>
</template>

<script>
import { Plus } from 'lucide-vue-next';

export default {
  name: 'AddButton',
  components: { Plus },
  emits: ['click'] 
}
</script>

<style scoped>
.btn_fixed {
  position: fixed;
  bottom: 5rem;
  right: 3.2rem;
  z-index: 5;
}
.btn-add{
    padding: 1rem;
    border-radius: 9999px;
    background-color: var(--bg);
    border: 1px solid var(--hover);
    color: var(--text-main);
    box-shadow: 0 2px 5px var(--hover);
}
.btn-add:hover{
    transition-property: transform;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 150ms;
    scale: 1.2;
}
</style>