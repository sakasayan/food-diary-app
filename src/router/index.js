import { createRouter, createWebHistory } from 'vue-router';
import store from '@/store'; // Импортируйте store

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
    meta: { requiresAuth: false } // ✅ Доступно всем
  },
  {
    path: '/create-dish',
    name: 'CreateDish',
    component: () => import('../views/CreateDish.vue'),
    meta: { requiresAuth: true } // 🔒 Только авторизованным
  },
  {
    path: '/meal-planner',
    name: 'MealPlanner',
    component: () => import('../views/MealPlannerView.vue'),
    meta: { requiresAuth: true } // 🔒 Только авторизованным
  }
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
});

// ⭐ Глобальный guard для защиты роутов
router.beforeEach((to, from, next) => {
  const isAuthenticated = !!store.getters.isAuthenticated;
  
  // Если страница требует авторизации, а пользователь не вошёл
  if (to.meta.requiresAuth && !isAuthenticated) {
    // Открываем модальное окно авторизации через событие
    window.dispatchEvent(new CustomEvent('open-auth-modal'));
    
    // Показываем мягкое уведомление (вместо alert)
    console.warn('⚠️ Требуется авторизация для:', to.fullPath);
    
    // Остаёмся на текущей странице или редиректим на главную
    next({ name: 'Home' });
    return;
  }
  
  next();
});

export default router;