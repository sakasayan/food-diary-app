<template>
  <div class="wrap-app">
    <AppHeader />
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <AppFooter />
  </div>
</template>

<script>
import { useStore } from 'vuex';
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'

export default {
  name: 'App',
  components: {
    AppHeader,
    AppFooter
  },
  setup() {
    const store = useStore();
    
    // ⭐ Загружаем данные при монтировании приложения
    store.dispatch('loadAllData').then(() => {
      console.log('✅ Данные загружены');
    });
  },
  mounted() {
  this.$store.dispatch('loadProducts');
}
}
</script>

<style>
.wrap-app {
  height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
}

/* === MAIN: 80% ширины, по центру === */
.main-content {
  width: 80%;              /* ⭐ Фиксированная ширина 80% */
  max-width: 1200px;       /* ⭐ Ограничение для больших экранов */
  margin: 0 auto;          /* ⭐ Центрирование по горизонтали */
  flex: 1;                 /* ⭐ Занимает всё доступное место между header и footer */
  padding: 1rem 0;         /* ⭐ Отступы сверху/снизу */
  overflow-y: auto;        /* ⭐ Скролл внутри main, если контент не влезает */
}

/* === АДАПТИВ: на мобильных 100% ширины === */
@media (max-width: 768px) {
  .main-content {
    width: 95%;            /* ⭐ На планшетах и телефонах — почти во всю ширину */
    padding: 0.5rem 0;
  }
}

@media (max-width: 480px) {
  .main-content {
    width: 100%;           /* ⭐ На очень маленьких экранах — 100% */
    padding: 0;
  }
}

/* === АНИМАЦИИ === */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* === БАЗОВЫЕ СТИЛИ === */
body {
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Убираем стандартные отступы у всех элементов */
*, *::before, *::after {
  box-sizing: border-box;
}
</style>