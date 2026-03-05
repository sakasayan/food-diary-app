<template>
  <div class="search-block">
    <input
      v-model="query"
      type="text"
      placeholder="Начните писать название..."
      class="inp-prod"
      @input="onInput"
    />
    <div v-if="showList && filtered.length > 0" class="select-list">
      <div
        v-for="p in filtered"
        :key="p.id"
        @click="select(p)"
        class="select-list-items"
      >
        <span>{{ p.name }}</span>
        <span>{{ p.kcal }} ккал</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SearchBlock',
  props: {
    value: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      query: this.value,
      showList: false
    };
  },
  computed: {
    filtered() {
      const q = this.query.toLowerCase().trim();
      if (q.length < 2) return [];
      const all = this.$store?.state?.products || [];
      return all.filter(p =>
        (p.name || '').toLowerCase().includes(q)
      ).slice(0, 15);
    }
  },
  methods: {
    onInput() {
      this.showList = true;
      // эмитируем изменение родителю, если нужно
      this.$emit('update:query', this.query);
    },
    select(product) {
      this.$emit('select', product);
      this.query = product.name;
      this.showList = false;
    }
  }
};
</script>

<style scoped>
.select-list{
  position: absolute;
  width: 100%;
  z-index: 10;
  background-color: var(--bg);
  border-width: 1px;
  border-color:var(--border);
  border-radius: .75rem;
  max-height: 15rem;
  overflow-y: auto;
}
.select-list-items{
  display: flex;  
  justify-content:space-between ;
  align-items: center;
  padding: 1rem;
  cursor: pointer;
  border-bottom: 1px solid var(--border);  
}
.select-list-items:hover{
  background-color: var(--bg);
  opacity: 0.3;
}
.select-list-items span{
  color: var(--bg);
}
.select-list {
  position: absolute;
  width: 100%;
  z-index: 10;
  background-color: var(--bg);
  border: 1px solid var(--border);
  border-radius: .75rem;
  max-height: 15rem;
  overflow-y: auto;
}
.select-list-items {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  cursor: pointer;
  border-bottom: 1px solid var(--border);
}
.select-list-items:hover {
  background-color: var(--bg);
  opacity: 0.9;
}
.inp-prod{
  width: 100%;
  border-radius: .75rem;
  outline: 2px solid transparent;
  outline-offset: 2px;
  border-width: 1px;
  padding: .5rem;
  background-color: var(--bg);
  opacity: .9;
  border-color:var(--border);
  color:var(--text-main);
}
.inp-prod:focus{
  border-color:var(--border);
  box-shadow: 0 2px 5px var(--hover);
  color:var(--text-main);
}
.search-block{
  position: relative;
  width: 100%;
}
.search-block span{
  color: var(--text-main);  
}
</style>