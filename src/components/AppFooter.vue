<template>
  <nav class="fixed bottom-0 left-0 right-0 h-16 flex items-center justify-around pb-safe bg-white border-t border-gray-200">
    
    <!-- ⭐ ДНЕВНИК: доступен ВСЕМ -->
    <router-link 
      to="/" 
      class="flex flex-col items-center justify-center w-full h-full"
      active-class="link-selected"
    >
      <BookOpen class="w-6 h-6" />
      <span class="menu-span">Дневник</span>
    </router-link>

    <!-- ⭐ ПЛАН: только для авторизованных -->
    <template v-if="isAuthenticated">
      <router-link 
        to="/meal-planner" 
        class="flex flex-col items-center justify-center w-full h-full"
        active-class="link-selected"
      >
        <Calendar class="w-6 h-6" />
        <span class="menu-span">План</span>
      </router-link>

      <!-- ⭐ СОЗДАТЬ: только для авторизованных -->
      <router-link 
        to="/create-dish" 
        class="flex flex-col items-center justify-center w-full h-full"
        active-class="link-selected"
      >
        <PlusCircle class="w-6 h-6" />
        <span class="menu-span">Создать</span>
      </router-link>
    </template>

    <!-- ⭐ ЗАГЛУШКА ДЛЯ ГОСТЕЙ (опционально) -->
    <template v-else>
      <div class="flex flex-col items-center justify-center w-full h-full opacity-40 cursor-not-allowed" title="Войдите для доступа">
        <Calendar class="w-6 h-6" />
        <span class="menu-span">План</span>
      </div>
      <div class="flex flex-col items-center justify-center w-full h-full opacity-40 cursor-not-allowed" title="Войдите для доступа">
        <PlusCircle class="w-6 h-6" />
        <span class="menu-span">Создать</span>
      </div>
    </template>
    
  </nav>
</template>

<script>
import { mapGetters } from 'vuex';
import { BookOpen, PlusCircle, Calendar } from 'lucide-vue-next';

export default {
  name: 'AppFooter',
  components: {
    BookOpen,
    PlusCircle,
    Calendar
  },
  computed: {
    ...mapGetters(['isAuthenticated']) // ⭐ Получаем статус авторизации из Vuex
  }
}
</script>

<style scoped>
a .menu-span {
  color: inherit;
  font-size: .75rem;
  line-height: 1rem;
  margin-top: .25rem;
}

/* Активная ссылка */
.link-selected {
  color: var(--text-muted);
  font-weight: 600;
}

/* Стили для неактивных кнопок (заглушки) */
.cursor-not-allowed {
  pointer-events: none; /* Запрещаем клики */
}

.opacity-40 {
  opacity: 0.4;
}

.pb-safe {
  padding-bottom: env(safe-area-inset-bottom);
}

/* Анимация появления/исчезновения кнопок */
.v-enter-active,
.v-leave-active {
  transition: opacity 0.3s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>