<template>
  <header class="app-header">
    
    <!-- ⭐ ЛЕВАЯ ЧАСТЬ: Профиль (только если авторизован) -->
    <div v-if="isAuthenticated" class="profile-section" @click="openProfileModal" title="Мой профиль">
      <div class="avatar-circle">
        <User size="20" />
      </div>
      <div class="profile-info">
        <span class="user-method">
          <!-- Отображаем способ входа -->
          <Mail v-if="authMethod === 'email'" size="12" class="mini-icon"/>
          <Phone v-if="authMethod === 'phone'" size="12" class="mini-icon"/>
          {{ authMethodLabel }}
        </span>
      </div>
    </div>

    <!-- ⭐ ПРАВАЯ ЧАСТЬ: Кнопки управления -->
    <div class="controls-section">
      <ToggleButton 
        :isLoggedIn="isAuthenticated" 
        @toggleModal="openAuthModal" 
        @logout="handleLogoutRequest" 
      />
    </div>

    <!-- Модальные окна -->
    <AuthModal v-if="showAuthModal" @close="closeAuthModal" />
    
    <!-- Профиль модал (заглушка, можно расширить) -->
    <div v-if="showProfileModal" class="modal-backdrop" @click.self="showProfileModal = false">
      <div class="modal-card">
        <h3>Профиль</h3>
        <p>Вы вошли через: <strong>{{ authMethodLabel }}</strong></p>
        <button @click="showProfileModal = false" class="btn-close">Закрыть</button>
      </div>
    </div>
    
    <!-- ⭐ ОТЛАДОЧНЫЙ БЛОК (виден только в dev-режиме) -->
    <div v-if="isDebugMode" class="debug-badge" :class="userRoleClass">
      <span v-if="currentUser">
        🔐 {{ currentUser.email?.split('@')[0] }} 
        <span class="role-badge" :class="currentUser.role">
          {{ currentUser.role || 'guest' }}
        </span>
      </span>
      <span v-else>👤 Гость</span>
    </div>
    
  </header>
</template>

<script>
import { mapGetters, mapMutations } from 'vuex';
import { User, Mail, Phone } from 'lucide-vue-next';
import ToggleButton from './ToggleButton.vue';
import AuthModal from './AuthModal.vue';

export default {
  name: 'AppHeader',
  components: {
    ToggleButton,
    AuthModal,
    User,
    Mail,
    Phone
  },
  data() {
    return {
      showAuthModal: false,
      showProfileModal: false,
      // ⭐ Флаг отладки: включается автоматически в dev-режиме
      isDebugMode: process.env.NODE_ENV === 'development'
    };
  },
  computed: {
    ...mapGetters(['isAuthenticated', 'currentUser', 'isAdmin', 'userRole']), 
    
    // Определяем метод входа из данных пользователя
    authMethod() {
      return this.currentUser?.authMethod || 'email';
    },
    
    authMethodLabel() {
      return this.authMethod === 'email' ? 'Email' : 'Телефон';
    },
    
    // ⭐ Класс для цветовой индикации роли
    userRoleClass() {
      const role = this.currentUser?.role;
      if (role === 'admin') return 'role-admin';
      if (role === 'user') return 'role-user';
      return 'role-guest';
    }
  },
  methods: {
    ...mapMutations(['LOGOUT']),
    
    openAuthModal() {
      this.showAuthModal = true;
    },
    
    closeAuthModal() {
      this.showAuthModal = false;
    },
    
    openProfileModal() {
      this.showProfileModal = true;
    },
    
    // ⭐ Запрос на выход с подтверждением
    handleLogoutRequest() {
      if (confirm('Вы точно хотите выйти из профиля?')) {
        this.performLogout();
      }
    },
    
    // ⭐ Реальное выполнение выхода
    performLogout() {
      this.LOGOUT();
      this.showProfileModal = false;
      
      if (this.$route.meta.requiresAuth) {
        this.$router.push({ name: 'Home' });
      }
    }
  },
  mounted() {
    if (this.isDebugMode) {
      console.log('🔐 AppHeader mounted');
      console.log('   isAuthenticated:', this.isAuthenticated);
      console.log('   currentUser:', this.currentUser);
      console.log('   userRole:', this.userRole);
      console.log('   isAdmin:', this.isAdmin);
    }
  },
  watch: {
    currentUser: {
      handler(newVal) {
        if (this.isDebugMode) {
          console.log('🔄 currentUser changed:', newVal);
          if (newVal?.role) {
            console.log('👑 Роль пользователя:', newVal.role);
          }
        }
      },
      deep: true,
      immediate: true
    }
  }
};
</script>

<style scoped>
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 1rem;
  background-color: var(--bg);
  box-shadow: 0 3px 5px var(--hover);
  height: 7vh;
  width: 100%;
  box-sizing: border-box;
  position: relative; /* Для позиционирования debug-блока */
}

/* === Левая часть: Профиль === */
.profile-section {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.2s;
}

.profile-section:hover {
  background: rgba(128, 128, 128, 0.1);
}

.avatar-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--hover);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-info {
  display: flex;
  flex-direction: column;
}

.user-method {
  font-size: 0.75rem;
  color: var(--text-second);
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
}

.mini-icon {
  opacity: 0.7;
}

/* === Правая часть: Контролы === */
.controls-section {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* === Модальное окно профиля === */
.modal-backdrop {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  background: var(--bg);
  padding: 1.5rem;
  border-radius: 1rem;
  min-width: 250px;
  text-align: center;
  border: 1px solid var(--border);
}

.modal-card h3 { margin-top: 0; }
.modal-card p { margin: 1rem 0; color: var(--text-second); }

.btn-close {
  background: var(--hover);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
}

/* ⭐ СТИЛИ ДЛЯ ОТЛАДОЧНОГО БЛОКА */
.debug-badge {
  position: absolute;
  top: 0.25rem;
  left: 50%;
  transform: translateX(-50%);
  background: #1e293b;
  color: #e2e8f0;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-family: monospace;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 10;
  border: 1px solid var(--border);
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.role-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 4px;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.65rem;
  letter-spacing: 0.05em;
}

.role-badge.admin {
  background: #ef4444;
  color: white;
}

.role-badge.user {
  background: #3b82f6;
  color: white;
}

.role-badge.guest {
  background: #64748b;
  color: white;
}

/* Цветовая индикация всего бейджа */
.debug-badge.role-admin {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.15);
}

.debug-badge.role-user {
  border-color: #3b82f6;
  background: rgba(59, 130, 246, 0.15);
}

.debug-badge.role-guest {
  border-color: #64748b;
  background: rgba(100, 116, 139, 0.15);
}
</style>