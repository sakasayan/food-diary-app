<template>
  <div class="shopping-list-container">
    <div class="shopping-list-header">
      <h2>📋 Список покупок</h2>
      <div class="header-actions">
        <button @click="exportToCSV" class="btn-export">📥 Экспорт в CSV</button>
        <button @click="printList" class="btn-print">🖨️ Печать</button>
      </div>
    </div>
    
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Расчет списка покупок...</p>
    </div>
    
    <div v-else-if="products.length === 0" class="empty-state">
      <p>Добавьте блюда в план, чтобы сформировать список покупок</p>
    </div>
    
    <div v-else class="shopping-list">
      <div class="list-summary">
        <div class="summary-item">
          <span class="label">Всего продуктов:</span>
          <span class="value">{{ products.length }}</span>
        </div>
        <div class="summary-item">
          <span class="label">Общий вес:</span>
          <span class="value">{{ totalWeight }}г</span>
        </div>
        <div class="summary-item">
          <span class="label">Дней планирования:</span>
          <span class="value">{{ daysWithDishes }} из 7</span>
        </div>
      </div>
      
      <div class="products-list">
        <div class="products-header">
          <div class="header-col product-name">Продукт</div>
          <div class="header-col category">Категория</div>
          <div class="header-col weight">Вес (г)</div>
          <div class="header-col count">Количество блюд</div>
        </div>
        
        <div 
          v-for="(product, index) in sortedProducts" 
          :key="index"
          class="product-row"
        >
          <div class="product-col product-name">{{ product.name }}</div>
          <div class="product-col category">{{ product.category }}</div>
          <div class="product-col weight">
            <span class="weight-value">{{ Math.round(product.totalWeight) }}г</span>
          </div>
          <div class="product-col count">{{ product.dishCount }}</div>
        </div>
      </div>
      
      <div class="shopping-tips">
        <h4>💡 Советы по покупкам:</h4>
        <ul>
          <li>Покупайте продукты с запасом 10-15% на случай непредвиденных ситуаций</li>
          <li>Обращайте внимание на срок годности скоропортящихся продуктов</li>
          <li>Разделяйте список по категориям (овощи, мясо, крупы) для удобства в магазине</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue';

export default {
  name: 'ShoppingList',
  props: {
    weeklyPlan: {
      type: Object,
      required: true
    }
  },
  setup(props) {
    const loading = ref(true);
    const products = ref([]);

    // Расчет списка покупок при изменении плана
    watch(() => props.weeklyPlan, () => {
      calculateShoppingList();
    }, { deep: true, immediate: true });

    function calculateShoppingList() {
      loading.value = true;
      setTimeout(() => {
        const productMap = new Map();

        // Проходим по всем дням недели
        Object.values(props.weeklyPlan).forEach(day => {
          // Проходим по всем приемам пищи
          Object.values(day).forEach(meal => {
            if (meal && meal.dish) {
              // Проходим по всем ингредиентам блюда
              meal.dish.ingredients.forEach(ingredient => {
                if (ingredient.product && ingredient.weight) {
                  const productName = ingredient.product.name;
                  const productKey = `${productName}_${ingredient.product.id}`;

                  // Рассчитываем чистый вес после потерь
                  let cleanWeight = ingredient.weight;
                  cleanWeight *= (1 - (ingredient.mechanicalWaste || 0) / 100);
                  cleanWeight *= (1 - (ingredient.thermalWaste || 0) / 100);

                  if (!productMap.has(productKey)) {
                    productMap.set(productKey, {
                      name: productName,
                      category: ingredient.product.category || 'Разное',
                      totalWeight: 0,
                      dishCount: 0,
                      product: ingredient.product
                    });
                  }

                  const productData = productMap.get(productKey);
                  productData.totalWeight += cleanWeight;
                  productData.dishCount += 1;
                }
              });
            }
          });
        });

        products.value = Array.from(productMap.values());
        loading.value = false;
      }, 300);
    }

    const sortedProducts = computed(() => {
      return [...products.value].sort((a, b) => b.totalWeight - a.totalWeight);
    });

    const totalWeight = computed(() => {
      return Math.round(products.value.reduce((sum, p) => sum + p.totalWeight, 0));
    });

    const daysWithDishes = computed(() => {
      return Object.values(props.weeklyPlan).filter(day => {
        return Object.values(day).some(meal => meal && meal.dish);
      }).length;
    });

    function exportToCSV() {
      const headers = ['Продукт', 'Категория', 'Вес (г)', 'Количество блюд'];
      const rows = sortedProducts.value.map(p => [
        p.name,
        p.category,
        Math.round(p.totalWeight),
        p.dishCount
      ]);

      const csvContent = [
        headers.join(';'),
        ...rows.map(row => row.join(';'))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `shopping_list_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    function printList() {
      const printWindow = window.open('', '_blank');
      const sorted = sortedProducts.value;
      
      printWindow.document.write(`
        <html>
          <head>
            <title>Список покупок</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 40px; }
              h1 { color: #333; text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
              th { background-color: #667eea; color: white; }
              tr:nth-child(even) { background-color: #f9f9f9; }
              .summary { margin: 20px 0; padding: 15px; background: #f0f0f0; border-radius: 8px; }
            </style>
          </head>
          <body>
            <h1>📋 Список покупок</h1>
            <div class="summary">
              <p><strong>Всего продуктов:</strong> ${sorted.length}</p>
              <p><strong>Общий вес:</strong> ${totalWeight.value}г</p>
              <p><strong>Дней планирования:</strong> ${daysWithDishes.value} из 7</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Продукт</th>
                  <th>Категория</th>
                  <th>Вес (г)</th>
                  <th>Количество блюд</th>
                </tr>
              </thead>
              <tbody>
                ${sorted.map(p => `
                  <tr>
                    <td>${p.name}</td>
                    <td>${p.category}</td>
                    <td>${Math.round(p.totalWeight)}г</td>
                    <td>${p.dishCount}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }

    return {
      loading,
      products,
      sortedProducts,
      totalWeight,
      daysWithDishes,
      exportToCSV,
      printList
    };
  }
}
</script>

<style scoped>
.shopping-list-container {
  background: var(--bg);
  border-radius: 16px;
  padding: 25px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.shopping-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid var(--border);
}

.shopping-list-header h2 {
  color: var(--text-main);
  font-size: 1.8rem;
  font-weight: 700;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn-export,
.btn-print {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.btn-export {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-export:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-print {
  background: #10b981;
  color: white;
}

.btn-print:hover {
  background: #059669;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.loading-state,
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-second);
}

.loading-state .spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(102, 126, 234, 0.3);
  border-top-color: #667eea;
  border-radius: 50%;
  margin: 0 auto 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.list-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 25px;
  padding: 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  color: white;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-item .label {
  font-size: 0.95rem;
  opacity: 0.9;
}

.summary-item .value {
  font-size: 1.5rem;
  font-weight: 700;
}

.products-list {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
}

.products-header,
.product-row {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1fr 1fr;
  gap: 15px;
  padding: 15px 20px;
}

.products-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 700;
  font-size: 0.95rem;
}

.header-col {
  text-align: left;
}

.product-row {
  border-bottom: 1px solid var(--border);
  transition: background-color 0.2s;
}

.product-row:last-child {
  border-bottom: none;
}

.product-row:hover {
  background: rgba(102, 126, 234, 0.05);
}

.product-col {
  display: flex;
  align-items: center;
  font-size: 0.95rem;
  color: var(--text-main);
}

.weight-value {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 600;
}

.shopping-tips {
  margin-top: 30px;
  padding: 20px;
  background: #fef3c7;
  border-radius: 12px;
  border-left: 4px solid #f59e0b;
}

.shopping-tips h4 {
  color: #92400e;
  margin-top: 0;
  margin-bottom: 10px;
}

.shopping-tips ul {
  margin: 0;
  padding-left: 20px;
  color: #78350f;
  line-height: 1.6;
}

.shopping-tips li {
  margin-bottom: 8px;
}
</style>