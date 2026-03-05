<template>
  <div class="select-modal ">
    <div class="modal-h">      
      <div class="title-box">
        <h2>Добавить продукт</h2>
        <button @click="$emit('close')" class="btn-close">✕</button>
      </div>
      <div class="meal-block">
        <div>
          <label>Прием пищи</label>
          <div class="meal-items">
            <button 
              v-for="cat in categories" :key="cat"
              @click="entry.category = cat"
              :class="entry.category === cat ? 'meal-text' : 'meal-text-hover'"
            >
              {{ cat }}
            </button>
          </div>
        </div>
        <div class="cancel">
          <SearchBlock
            @select="onProductSelected"
          />                 
          <button @click="entry.product = null; searchQuery = ''">✕</button>
        </div>
        <div v-if="entry.product" class="info-box">          
          <label>Сколько грамм?</label>
          <div class="search-block">            
            <input 
              v-model.number="entry.weight" 
              type="number" 
              autofocus
              class="inp-weight"
              placeholder="0"
            />
            <span class="absolute right-4 top-3">г</span>
          </div>
          <div class="total">
            <div class="text">Калорийность:</div>
            <div class="text">{{ calculatedKcal }} <span class="text">ккал</span></div>
          </div>
        </div>
        <button 
        @click="save"
        :disabled="!entry.product || !entry.weight || entry.weight <= 0"
        class="btn-add"
      >
        Добавить
      </button>
      </div>
    </div>
  </div>
</template>
<script>
import SearchBlock from './SearchBlock.vue';
export default {
  components: { SearchBlock },
  props: {
    editData: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      searchQuery: '',
      showResults: false, // не используется напрямую,ld оставить для совместимости
      categories: ['ЗАВТРАК', 'ОБЕД', 'ПОЛДНИК', 'УЖИН', 'ПЕРЕКУС'],
      entry: {
        category: 'ЗАВТРАК',
        product: null,
        weight: null
      }
    }
  },
  mounted() {
    if (this.editData) {
      this.entry = { ...this.editData };
      this.searchQuery = this.editData.product.name;
    }
  },
  computed: {
    calculatedKcal() {
      if (!this.entry.product || !this.entry.weight) return 0;
      return Math.round((this.entry.product.kcal * this.entry.weight) / 100);
    }
  },
  methods: {
    onProductSelected(product) {
      this.entry.product = product;
      this.searchQuery = product.name;
      // можно скрыть выпадающий список внутри SearchBlock, если API требует
      // this.$refs.searchBlock?.close?.();
      // здесь можем дополнительно логировать
      console.log('Выбран продукт:', product);
    },
    save() {
      if (this.editData) {
        // Режим редактирования
        this.$store.commit('UPDATE_ENTRY', this.entry);
      } else {
        // Режим создания
        const newEntry = {
          ...this.entry,
          id: Date.now(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: new Date().toLocaleDateString()
        };
        this.$store.commit('ADD_ENTRY', newEntry);
      }
      this.$emit('close');
    }
  }
}
</script>
<style>
.btn-add{     
  color: var(--text-main);
  border-radius: .75rem;
  background-color: var(--btn-main);
  padding: .75rem 0;
  margin: .5rem 0;
}
.total .text{
  color: var(--text-main);
  text-transform: uppercase;
  margin-top: 2vh;
  font-style: italic;
  font-weight: 500;
}
.total{
  display: flex;
  justify-content: space-between;
  align-items: end;
  
}
.cancel{
  display: flex;
  justify-content: end;
  align-items:center;
}
.cancel button{
  margin: 0 1vw;
}
.info-box label{
  display:block;
  margin: .25rem;
}


.inp-weight{
  width: 100%;
  padding: .5rem;
  background-color: var(--bg);
  color: var(--text-main);
  border-radius: .75rem;
  border-width: 1px;
  border-color:var(--border);
  outline: none;
}
.inp-weight:focus{
  border-color:var(--border-hover);
}

.meal-text{
  color:var(--text-main);
  background-color: var(--bg);
  box-shadow: 0 2px 5px var(--hover);
}
.meal-text-hover{
  color:var(--text-main);
  background-color: var(--bg);  
}
.meal-items{
  display: grid;
  gap: .5rem;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  padding: 1vh 0;
}
.meal-items button{
  font-size: .75rem;
  line-height: 1rem;
  font-weight: 500;
  border-radius: .5rem;
  padding: 1vh 1vw;
}
.meal-block{
  padding-right: .25rem;
}
.meal-block label{
  display: block;
  font-size: .875rem;
  line-height: 1.25rem;
  color:  var(--text-main);
  font-weight: 600;  
}
.select-modal{
  position: fixed;
  top:0;
  left: 0;
  right:0;
  bottom: 0;
  display: flex;
  justify-content: center;
  padding: 5vh 0;
}
.btn-close{
  color: var(--text-second);
  opacity: 0.9;
}
.btn-close:hover{
  color: var(--text-main);
  padding: .5rem;
  font-size: 1.5rem;
    line-height: 2rem;
}
.modal-h{
  display: flex;
  height: fit-content;
  padding: 1.5rem;
  flex-direction: column;
  border-radius: 1rem;
  background-color: var(--bg) ;
  z-index: 100;
  margin:0 5vw;
  width: 100%;
  box-shadow: 0 5px 7px var(--hover);
}
.info-box{
  margin: 2vh 0;
  background-color: var(--bg);
  border: 1px solid var(--border);
}
.title-box{
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}
.title-box h2{
  font-size: 1.25rem;
  line-height: 1.75rem;
  color: var(--text-main);
  font-weight: 700;
}
</style>