<template>
  <div class="wrap-card">    
    <div class="title-item">
      <div class="meal-info">
        <span>{{ group.category }}</span>
        <span>{{ group.date }}</span>
      </div>
      <div class="text-right">
        <span>{{ Math.round(group.totalKcal) }} ккал</span>
      </div>
    </div>

    <div>
      <div 
        v-for="item in group.items" 
        :key="item.id"
        class="product-items"
      >
        <div class="flex-1">
          <div class="item">{{ item.product.name }}</div>
          <div class="item">
            {{ item.weight }} г · {{ Math.round(item.kcal) }} ккал
          </div>
        </div>
        
        <div class="nutritionalblock">          
          <div class="text-right">
            Б: {{ item.b.toFixed(1) }}<br>
            Ж: {{ item.j.toFixed(1) }}<br>
            У: {{ item.u.toFixed(1) }}
          </div>
          
          <div>
            <button 
              @click="$emit('edit', item)" 
              class="service_btn"
            >
              <Pencil size="16" />
            </button>
            <button 
              @click="$emit('delete', item.id)" 
              class="service_btn"
            >
              <Trash2 size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="sum-info">
      <div class="sum-info-text"><span>Белки</span> {{ group.totalB.toFixed(1) }}г</div>
      <div class="sum-info-text"><span>Жиры</span> {{ group.totalJ.toFixed(1) }}г</div>
      <div class="sum-info-text"><span>Углеводы</span> {{ group.totalU.toFixed(1) }}г</div>
    </div>
  </div>
</template>

<script>
import { Pencil, Trash2 } from 'lucide-vue-next';

export default {
  name: 'MealCard',
  components: { Pencil, Trash2 },
  props: {
    group: {
      type: Object,
      required: true
    }
  },
  created() {
    if (!this.group || !this.group.items) {
      console.warn('Группа или её элементы отсутствуют!', this.group);
    }
  },
}
</script>
<style scoped>
.sum-info-text{
  font-size: 1rem;
}
.sum-info-text span{
  display: block;
  font-weight: 600;
}
.sum-info{
  display: flex;
  justify-content: space-around;
  text-align: center;
  color: var(--text-main);
  border-top-width: 1px;
  border-color: var(--border);
  padding: 1vh 1vw;
}
.service_btn{
  padding: .5rem;  
}
.service_btn:hover{
  color: var(--border-hover);
}
.nutritionalblock{
  display: flex;
  align-items: center;
  gap: 1rem;
  color: var(--bg);
  font-weight: 300;
}
.item{
  color: var(--bg);
  font-size: 1rem;
  font-weight: 600;
}
.product-items{  
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.title-item span{
  color: var(--bg);
  font-weight: 700;
  margin: 1vh 1vw;
}
.title-item{
  padding: 1vh 3vw;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.wrap-card{
  background-color: var(--bg);
  opacity: 0.7;
  border-radius: 1rem;
  border-width: 1px;
  margin-bottom: 1vh;
  border-color: var(--border);
  box-shadow: 0 10px 20px var(--hover);
}
</style>