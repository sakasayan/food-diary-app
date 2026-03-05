<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="sign-wrap">
      <div class="container" :class="{ active: !isLogin }">
        
        <!-- === РЕГИСТРАЦИЯ === -->
        <div class="form-container sign-up">
          <form @submit.prevent="handleRegister" @click.stop>
            <h1>Создание аккаунта</h1>
            
            <div v-if="registerStep === 1">
              <!-- ⭐ УНИВЕРСАЛЬНОЕ ПОЛЕ: автоопределение email/телефон -->
              <input 
                ref="contactInput"
                type="text"
                v-model="contact"
                :placeholder="inputPlaceholder"
                :pattern="inputPattern"
                @input="onContactInput"
                @blur="validateContact"
                autocomplete="username"
                required
              />
              <small class="hint">Введите email или телефон (например, +79991234567)</small>
              
              <button type="submit" :disabled="sendingCode || !isContactValid">
                {{ sendingCode ? 'Отправка...' : 'Получить код' }}
              </button>
            </div>
            
            <div v-else-if="registerStep === 2">
              <p>Код отправлен на {{ contactForCode }}</p>
              <input 
                type="text" 
                v-model="verificationCode" 
                placeholder="Введите 6-значный код" 
                maxlength="6"
                pattern="[0-9]{6}"
                inputmode="numeric"
                required
              />
              <div class="dual-btn">
              <button type="submit" :disabled="verifying">
                {{ verifying ? 'Проверка...' : 'Подтвердить' }}
              </button>              
              </div>
            </div>
            
            <p v-if="error" class="error-msg">{{ error }}</p>
          </form>
        </div>
        
        <!-- === ВХОД === -->
        <div class="form-container sign-in">
          <form @submit.prevent="handleLogin" @click.stop>
            <h1>Войти</h1>
            
            <div v-if="loginStep === 1">
              <!-- ⭐ То же универсальное поле для входа -->
              <input 
                ref="contactInput"
                type="text"
                v-model="contact"
                :placeholder="inputPlaceholder"
                :pattern="inputPattern"
                @input="onContactInput"
                @blur="validateContact"
                autocomplete="username"
                required
              />
              <small class="hint">Введите email или телефон</small>
              
              <button type="submit" :disabled="sendingCode || !isContactValid">
                {{ sendingCode ? 'Отправка...' : 'Получить код' }}
              </button>
              <a href="#" @click.prevent="forgotPassword">Забыли данные для входа?</a>
            </div>
            
            <div v-else-if="loginStep === 2">
              <p>Код отправлен на {{ contactForCode }}</p>
              <input 
                type="text" 
                v-model="verificationCode" 
                placeholder="Введите 6-значный код" 
                maxlength="6"
                pattern="[0-9]{6}"
                inputmode="numeric"
                required
              />
              <button type="submit" :disabled="verifying">
                {{ verifying ? 'Проверка...' : 'Войти' }}
              </button>              
            </div>
            
            <p v-if="error" class="error-msg">{{ error }}</p>
          </form>
        </div>
        
        <!-- === ПЕРЕКЛЮЧАТЕЛЬ === -->
        <div class="toggle-container">
          <div class="toggle">
            <div class="toggle-panel toggle-left">
              <h1>Вернитесь назад</h1>
              <p>Введите свои личные данные для использования всех возможностей сайта</p>
              <button @click="switchToLogin">Войти</button>
            </div>
            <div class="toggle-panel toggle-right">
              <h1>Здравствуйте</h1>
              <p>Зарегистрируйтесь для входа на сайт</p>
              <button @click="switchToRegister">Зарегистрироваться</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapMutations } from 'vuex';

export default {
  name: 'AuthModal',
  props: {
    modelValue: { type: Boolean, default: true }
  },
  emits: ['update:modelValue', 'close'],
  
  data() {
    return {
      contact: '',           // ⭐ Одно поле для email и телефона
      verificationCode: '',
      isLogin: true,
      registerStep: 1,
      loginStep: 1,
      sendingCode: false,
      verifying: false,
      error: null,
      contactForCode: '',
      detectedType: null,    // 'email' | 'phone' | null
      isContactValid: false  // Флаг валидности ввода
    };
  },
  
  computed: {
    // ⭐ Динамический placeholder
    inputPlaceholder() {
      return this.detectedType === 'phone' 
        ? 'Телефон (например, +79991234567)' 
        : 'Email или телефон';
    },
    
    // ⭐ Динамический pattern для HTML5 валидации
    inputPattern() {
      if (this.detectedType === 'email') {
        return '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$';
      }
      if (this.detectedType === 'phone') {
        return '^\\+?[0-9\\s\\-\\(\\)]{10,}$';
      }
      return ''; // Без паттерна, если тип не определён
    }
  },
  
  methods: {
    ...mapMutations(['SET_USER', 'SET_TOKEN']),
    updateUIForRole(role) {
    // Например, включение видимости кнопки админа
    this.isAdmin = (role === 'admin');
    
    // Отобразите иконку профиля и обновите другие элементы UI
    // Например:
    this.showProfileIcon = true;
    this.userName = this.currentUser.name; // Сохраняем имя пользователя для отображения
  },
    closeModal() {
      this.$emit('update:modelValue', false);
      this.$emit('close');
      this.resetForm();
    },
    
    resetForm() {
      this.contact = '';
      this.verificationCode = '';
      this.detectedType = null;
      this.isContactValid = false;
      this.registerStep = 1;
      this.loginStep = 1;
      this.error = null;
      this.isLogin = true;
    },
    
    // ⭐ Определяет тип контакта по вводу
    detectContactType(value) {
      if (!value) return null;
      
      const trimmed = value.trim();
      
      // Проверка на email
      // ⭐ Внутри [...] символы + и . не требуют экранирования
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
        return 'email';
      }
      
      // Проверка на телефон (упрощённая)
      // Допускаем: +7 999 123-45-67, 89991234567, +7(999)123-45-67
      // ⭐ ИСПРАВЛЕНО: убраны лишние \ перед + и . внутри []
      const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{7,}$/;
      if (phoneRegex.test(trimmed)) {
        // Дополнительно проверяем, что есть минимум 10 цифр
        const digits = trimmed.replace(/\D/g, '');
        if (digits.length >= 10) {
          return 'phone';
        }
      }
      
      return null;
},
    
    // ⭐ Обработчик ввода: определяем тип и валидируем
    onContactInput() {
      this.detectedType = this.detectContactType(this.contact);
      this.validateContact();
    },
    
    // ⭐ Валидация при потере фокуса
    validateContact() {
      const type = this.detectContactType(this.contact);
      
      if (type === 'email') {
        // Простая валидация email
        this.isContactValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.contact.trim());
      } else if (type === 'phone') {
        // Валидация телефона: минимум 10 цифр
        const digits = this.contact.replace(/\D/g, '');
        this.isContactValid = digits.length >= 10;
      } else {
        this.isContactValid = false;
      }
    },
    
    getContactForRequest() {
      return this.contact.trim();
    },
    
    getContactType() {
      return this.detectedType || (this.detectContactType(this.contact));
    },
    
    resetRegister() {
      this.registerStep = 1;
      this.verificationCode = '';
      this.error = null;
    },
    
    resetLogin() {
      this.loginStep = 1;
      this.verificationCode = '';
      this.error = null;
    },
    
    switchToLogin() {
      this.isLogin = true;
    },
    
    switchToRegister() {
      this.isLogin = false;
    },
    
    forgotPassword() {
      alert('Для восстановления доступа используйте тот же email/телефон, что и при регистрации. Код придёт автоматически.');
    },
    
    // === РЕГИСТРАЦИЯ ===
    async handleRegister() {
      this.validateContact();
      
      if (!this.isContactValid) {
        this.error = 'Введите корректный email или телефон';
        return;
      }
      
      this.error = null;
      const contact = this.getContactForRequest();
      const contactType = this.getContactType();
      
      if (!contact || !contactType) {
        this.error = 'Не удалось определить тип контакта';
        return;
      }
      
      // Шаг 1: Запрос кода
      if (this.registerStep === 1) {
        this.sendingCode = true;
        this.contactForCode = contact;
        
        try {
          const endpoint = contactType === 'email' 
            ? '/api/auth/email/request' 
            : '/api/auth/phone/request';
            
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ [contactType]: contact })
          });
          
          const data = await response.json();
          
          if (!response.ok) {
            throw new Error(data.message || 'Ошибка отправки кода');
          }
          
          this.registerStep = 2;
          
        } catch (e) {
          this.error = e.message;
        } finally {
          this.sendingCode = false;
        }
      }
      // Шаг 2: Подтверждение кода
      else if (this.registerStep === 2) {
  if (!this.verificationCode || this.verificationCode.length !== 6) {
    this.error = 'Введите 6-значный код';
    return;
  }
  this.verifying = true;
  
  try {
    const endpoint = contactType === 'email'
      ? '/api/auth/email/verify'
      : '/api/auth/phone/verify';
      
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        [contactType]: contact,
        code: this.verificationCode
      })
    });
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Неверный код');
    }
    
    // ✅ Успех: сохраняем токен и пользователя
    localStorage.setItem('token', data.token);
    this.SET_USER(data.user);// ⭐ ЗАКРЫВАЕМ МОДАЛЬНОЕ ОКНО
    this.closeModal();
    
    // Редирект
    const redirect = sessionStorage.getItem('authRedirect') || '/';
    sessionStorage.removeItem('authRedirect');
    this.$router.replace(redirect);
    
  } catch (e) {
    this.error = e.message;
  } finally {
    this.verifying = false;
  }
}
},
    
    // === ВХОД ===
    async handleLogin() {
      this.validateContact();
      
      if (!this.isContactValid) {
        this.error = 'Введите корректный email или телефон';
        return;
      }
      
      this.error = null;
      const contact = this.getContactForRequest();
      const contactType = this.getContactType();
      
      if (!contact || !contactType) {
        this.error = 'Не удалось определить тип контакта';
        return;
      }
      
      // Шаг 1: Запрос кода
      if (this.loginStep === 1) {
        this.sendingCode = true;
        this.contactForCode = contact;
        
        try {
          const endpoint = contactType === 'email'
            ? '/api/auth/email/request'
            : '/api/auth/phone/request';
            
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ [contactType]: contact })
          });
          
          const data = await response.json();
          
          if (!response.ok) {
            throw new Error(data.message || 'Ошибка отправки кода');
          }
          
          this.loginStep = 2;
          
        } catch (e) {
          this.error = e.message;
        } finally {
          this.sendingCode = false;
        }
      }
      // Шаг 2: Подтверждение кода
      else if (this.loginStep === 2) {
  if (!this.verificationCode || this.verificationCode.length !== 6) {
    this.error = 'Введите 6-значный код';
    return;
  }
  
  this.verifying = true;
  
  try {
    const endpoint = contactType === 'email'
      ? '/api/auth/email/verify'
      : '/api/auth/phone/verify';
      
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        [contactType]: contact,
        code: this.verificationCode
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Неверный код');
    }
    
    // ✅ Успех: сохраняем токен и пользователя
    // После сохранения токена и пользователя:
    localStorage.setItem('token', data.token);
    this.SET_USER(data.user);

    // ⭐ Запрашиваем актуальные данные с сервера (включая роль)
    await this.$store.dispatch('fetchCurrentUser');

    // Затем закрываем модалку и редиректим
    this.closeModal();
    const redirect = sessionStorage.getItem('authRedirect') || '/';
    sessionStorage.removeItem('authRedirect');
    this.$router.replace(redirect);
          
        } catch (e) {
           this.error = e.message;
        } finally {
          this.verifying = false;
        }
      }
    }
  }
};
</script>

<style>
.dual-btn{
  display:flex;
  flex-direction: row;
}
/* === Ваши существующие стили + новые === */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.sign-wrap {
  position: fixed;
  top: 20%;
  left: 10%;
  right: 0;
  bottom: 0;
  background-color: var(--bg); 
  border: 1px solid var(--hover);
  box-shadow: 0 5px 15px var(--hover);
  border-radius: 1rem;
  width: 80%;
  height: 35%;
  z-index: 99;  
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.container {
  display: flex;
  height: fit-content;
  padding: 1.5rem;
  flex-direction: row; 
  width: 100%;  
  overflow: hidden;    
}

.error-msg {
  color: var(--error);
  font-size: 0.85rem;
  margin-top: 0.5rem;
  text-align: center;
}

.hint {
  display: block;
  font-size: 0.75rem;
  margin: 1rem 0;
  color: var(--text-second);
  text-align: center;
}

.link-btn {
  background: none;
  border: none;
  color: var(--hover);
  font-size: 0.9rem;
  cursor: pointer;
  margin-top: 0.5rem;
  padding: 0;
}

.link-btn:hover {
  text-decoration: underline;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

input:invalid {
  border-color: var(--error);
}

/* Подсветка валидного поля */
input.valid {
  border-color: #22c55e !important;
  background-color: rgba(34, 197, 94, 0.05);
}

.container p {
  font-size: 14px;
  line-height: 20px;
  letter-spacing: 0.3px;
  margin: 0.5rem 0;
  text-align: center;
}

.container span {
  font-size: 12px;
}

.container a {
  color: var(--text-main);
  font-size: 13.5px;
  text-decoration: none; 
}

.container button {
  background-color: var(--hover);
  color: var(--bg);
  font-size: 12px;
  width: 100%;
  padding: 1rem;  
  border: 1px solid transparent;
  border-radius: 0.5rem;
  font-weight: 600;
  text-transform: uppercase;
  cursor: pointer;
}

.container button.hidden {
  background-color: transparent;
  border-color: var(--hover);
}

.container form {
  background-color: var(--bg);
  display: flex;
  align-items: center;  
  justify-content: center;
  flex-direction: column;
  padding: 0 2.5rem;
  height: 100%;
}

.container input {
  background-color: #eee;
  border: none;
  margin: 8px 0;
  padding: 10px 15px;
  font-size: 13px;
  border-radius: 8px;
  width: 100%;
  outline: none;
  transition: border-color 0.2s;
}

.container input:focus {
  border: 2px solid var(--hover);
}

.form-container {
  position: absolute;
  top: 0;
  height: 100%;
  transition: all 0.6s ease-in-out;
}

.form-container form {
  border-radius: 1rem;
}

.sign-in {
  left: 0;
  width: 50%;
  z-index: 2;
}

.container.active .sign-in {
  transform: translateX(100%);
  border-radius: 0 1rem 1rem 0;  
}

.sign-up {
  left: 0;
  width: 50%;
  opacity: 0;
  z-index: 1;
}

.container.active .sign-up {
  transform: translateX(0%);
  opacity: 1;
  z-index: 5;
  animation: move 0.6s;
}

#login {
  background: var(--bg);
  color: var(--text-main)
}

@keyframes move {
  0%, 49.99% {
    opacity: 0;
    z-index: 1;
  }
  50%, 100% {
    opacity: 1;
    z-index: 5;
  }
}

.toggle-container {
  position: absolute;
  top: 0;
  left: 50%;
  width: 50%;
  height: 100%;
  overflow: hidden;
  transition: all 0.6s ease-in-out;
  border-radius: 0 1rem 1rem 0;
  z-index: 1000;
}

.container.active .toggle {
  transform: translateX(-100%);
  border-radius: 0 1rem 1rem 0;
}

.toggle {
  background-color: #512da8;
  height: 100%;
  background: linear-gradient(to right, #5c6bc0, #512da8);
  color: #fff;
  position: relative;
  left: -100%;
  height: 100%;
  width: 200%;
  transform: translateX(0);
  transition: all 0.6s ease-in-out;
}

.container.active .toggle {
  transform: translateX(50%);
}

.toggle-panel {
  position: absolute;
  width: 50%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 0 30px;
  text-align: center;
  top: 0;
  border-radius: 0 1rem 1rem 0;
  transform: translateX(0%);
  transition: all 0.6s ease-in-out;
}

.toggle-left {
  transform: translateX(-200%);
  border-radius: 0 1rem 1rem 0;
}

.container.active .toggle-left {
  transform: translateX(0);
  border-radius: 0 1rem 1rem 0;
}

.toggle-right {
  right: 0;
  transform: translateX(0);
  border-radius: 0 1rem 1rem 0;
}

.container.active .toggle-right {
  transform: translateX(200%);
  border-radius: 0 1rem 1rem 0;
}
</style>