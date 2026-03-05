import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';
import './main.css'

const app = createApp(App);

app.use(router);
app.use(store);

// ⭐ ЗАГРУЗКА ДАННЫХ ПРИ СТАРТЕ
store.dispatch('loadAllData').then(() => {
  console.log('✅ Данные о продуктах и потерях загружены');
}).catch(err => {
  console.error('❌ Ошибка загрузки данных:', err);
});

app.mount('#app');