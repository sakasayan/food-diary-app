<template>
  <button @click="handleClick" class="auth-btn" :title="isLoggedIn ? 'Выйти' : 'Войти'">
    <!-- Состояние: НЕ авторизован (Вход) -->
    <span v-if="!isLoggedIn" class="btn-content">
      <LogIn size="18" class="icon" />
      <span class="label">Войти</span>
    </span>
    
    <!-- Состояние: Авторизован (Выход) -->
    <span v-else class="btn-content logout">
      <LogOut size="18" class="icon" />
      <span class="label">Выйти</span>
    </span>
  </button>
</template>

<script>
import { LogIn, LogOut } from 'lucide-vue-next';

export default {
  name: 'ToggleButton',
  props: {
    isLoggedIn: { type: Boolean, required: true }
  },
  emits: ['toggleModal', 'logout'],
  components: { LogIn, LogOut },
  methods: {
    handleClick() {
      if (this.isLoggedIn) {
        // Если уже вошёл — эмитим событие выхода (обработаем в хедере с подтверждением)
        this.$emit('logout');
      } else {
        // Если гость — открываем модалку
        this.$emit('toggleModal');
      }
    }
  }
};
</script>

<style scoped>
.auth-btn {
  border: 1px solid var(--hover);
  border-radius: 0.5rem;
  padding: 0.4rem 0.8rem;
  display: flex;
  align-items: center;
  background: var(--bg);
  color: var(--text-main);
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.auth-btn:hover {
  background: var(--hover);
  color: white;
  border-color: var(--hover);
}

.btn-content {
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-content.logout {
  color: var(--error); /* Красный цвет для кнопки выхода */
}

.auth-btn:hover .btn-content.logout {
  color: white;
}

.icon {
  display: flex;
}

.label {
  font-weight: 500;
}

/* Скрываем текст на очень маленьких экранах, оставляем только иконку */
@media (max-width: 400px) {
  .label { display: none; }
  .auth-btn { padding: 0.4rem; }
}
</style>