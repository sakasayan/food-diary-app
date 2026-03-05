import { createStore } from 'vuex';
import Papa from 'papaparse';

const parseNum = (val) => {
  if (typeof val === 'string') {
    val = val.replace(',', '.').trim();
  }
  const num = parseFloat(val);
  return isNaN(num) ? 0 : num;
};

// ⭐ УПРОЩЕНО: JSON уже использует короткие ключи, просто возвращаем как есть
const normalizeNutrientName = (name) => {
  const clean = name.trim().toLowerCase();
  // Спец. обработка: если это витамин К из описания — возвращаем k2
  if (clean === 'k' && name.toLowerCase().includes('филлохинон')) return 'k2';
  return clean;
};

export default createStore({
  state: {
    products: [],
    nutrientLosses: {},
    entries: JSON.parse(localStorage.getItem('nutrition_entries') || '[]'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null
  },
  
  mutations: {
    // ⭐ ОБНОВЛЕННАЯ МУТАЦИЯ: парсит JSON вместо CSV
    SET_PRODUCTS(state, products) {
      // Если products уже массив объектов (из JSON) — просто обрабатываем
      // Если это результат Papa.parse (с meta) — берём products.data
      const productsArray = Array.isArray(products) ? products : (products.data || []);
      
      state.products = productsArray
        .filter(p => p['Продукт'])
        .map((p, index) => {        
          return {
            id: p.id || index,  // ⭐ Используем id из JSON, если есть
            name: (p['Продукт'] || 'Неизвестно').trim(),
            kcal: parseNum(p['Калории']),
            protein: parseNum(p['protein']),
            fat: parseNum(p['fat']),
            carbs: parseNum(p['carbs']),
            fiber: parseNum(p['fiber']),
            gi_raw: parseNum(p['ГИ(сырой)']),
            gi_cooked: parseNum(p['ГИ(термо)']),
            
            // ⭐ Витамины
            vitamins: {
              b1: parseNum(p['b1']),
              b2: parseNum(p['b2']),
              b4: parseNum(p['b4']),
              b5: parseNum(p['b5']),
              b6: parseNum(p['b6']),
              b8: parseNum(p['b8']),
              b9: parseNum(p['b9']),
              b12: parseNum(p['b12']),
              c: parseNum(p['c']),
              d: parseNum(p['d']),
              a: parseNum(p['a']),
              e: parseNum(p['e']),
              h: parseNum(p['h']),
              k2: parseNum(p['k2']),
              pp: parseNum(p['pp'])
            },
            
            // ⭐ Минералы
            minerals: {
              ca: parseNum(p['ca']),
              mg: parseNum(p['mg']),
              na: parseNum(p['na']),
              k: parseNum(p['k']),
              p: parseNum(p['p']),
              cl: parseNum(p['cl']),
              s: parseNum(p['s']),
              fe: parseNum(p['fe']),
              zn: parseNum(p['zn']),
              i: parseNum(p['i']),
              cu: parseNum(p['cu']),
              mn: parseNum(p['mn']),
              se: parseNum(p['se']),
              f: parseNum(p['f']),
              mo: parseNum(p['mo']),
              co: parseNum(p['co']),
              b: parseNum(p['b']),
              cr: parseNum(p['cr'])
            },
            
            // ⭐ Аминокислоты
            amino_acids: {
              valine: parseNum(p['Валин']),
              isoleucine: parseNum(p['Изолейцин']),
              leucine: parseNum(p['Лейцин']),
              lysine: parseNum(p['Лизин']),
              methionine: parseNum(p['Метионин']),
              threonine: parseNum(p['Треонин']),
              tryptophan: parseNum(p['Триптофан']),
              phenylalanine: parseNum(p['Фенилаланин'])
            },
            
            // ⭐ Детали жиров
            fats_detail: {
              sfa: parseNum(p['НЖК']), 
              mufa: parseNum(p['МНЖК']), 
              pufa: parseNum(p['ПНЖК']),
              omega3: parseNum(p['Омега-3']),
              omega6: parseNum(p['Омега-6']),
              cholesterol: parseNum(p['Холестерин'])
            },
            
            // ⭐ Другие вещества
            other: {
              hydroquinone: p['Гидрохинон'] || 'нет'
            },
            
            // ⭐ Потери
            mo_losses: parseNum(p['потери_МО']), 
            thermal_losses: {
              boil: parseNum(p['варка']),
              fry: parseNum(p['жарка']),
              stew: parseNum(p['тушение']),
              bake: parseNum(p['запекание']),
              parboil: parseNum(p['припускание']),
              privar: parseNum(p['привар'])
            }
          };
        });
    },
    
    SET_USER(state, user) {
      state.user = user;
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        localStorage.removeItem('user');
      }
    },    
    
    SET_TOKEN(state, token) {
      state.token = token;
      localStorage.setItem('token', token);
    },    
    
    LOGOUT(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },    
    
    SET_NUTRIENT_LOSSES(state, losses) {
      const normalizedLosses = {};      
      losses.forEach(item => {
        const rawName = item['Витамин-минерал-вещество'];
        const nutrientKey = normalizeNutrientName(rawName);
        
        if (!nutrientKey || nutrientKey === 'витамин-минерал-вещество') return;
        
        normalizedLosses[nutrientKey] = {
          mo: {
            min: parseNum(item['Потери_МО(мин)']),
            max: parseNum(item['Потери_МО(макс)']),
            description: item['Пояснение'] || ''
          },
          boil: {
            min: parseNum(item['Варка(мин)']),
            max: parseNum(item['Варка(макс)']),
            description: item['Пояснение_в'] || ''
          },
          fry: {
            min: parseNum(item['Жарка(мин)']),
            max: parseNum(item['Жарка(макс)']),
            description: item['Пояснение_ж'] || ''
          },
          stew: {
            min: parseNum(item['Тушение(мин)']),
            max: parseNum(item['Тушение(макс)']),
            description: item['Пояснение_туш'] || ''
          },
          bake: {
            min: parseNum(item['Запекание(мин)']),
            max: parseNum(item['Запекание(макс)']),
            description: item['Пояснение_зап'] || ''
          },
          parboil: {
            min: parseNum(item['Припускание(мин)']),
            max: parseNum(item['Припускание(макс)']),
            description: item['Пояснение_прип'] || ''
          }
        };
      });      
      state.nutrientLosses = normalizedLosses;
      console.log('✅ Загружено потерь:', Object.keys(normalizedLosses).length);
    },
    
    ADD_ENTRY(state, entry) {
      state.entries.unshift(entry);
      localStorage.setItem('nutrition_entries', JSON.stringify(state.entries));
    },
    
    DELETE_ENTRY(state, entryId) {
      state.entries = state.entries.filter(e => e.id !== entryId);
      localStorage.setItem('nutrition_entries', JSON.stringify(state.entries));
    },
    
    UPDATE_ENTRY(state, updatedEntry) {
      const index = state.entries.findIndex(e => e.id === updatedEntry.id);
      if (index !== -1) {
        state.entries[index] = updatedEntry;
        localStorage.setItem('nutrition_entries', JSON.stringify(state.entries));
      }
    }
  }, 
  
  actions: {
    // ⭐ ОБНОВЛЕННЫЙ ACTION: загружает из products-offline.json вместо CSV
    async loadProducts({ commit }) {
      try {
        // ⭐ Загружаем JSON вместо CSV
        const response = await fetch('/data/products-offline.json');
        
        if (!response.ok) {
          // Фоллбэк на CSV, если JSON не найден
          console.log('⚠️ products-offline.json не найден, пробуем products.csv');
          Papa.parse('/data/products.csv', {
            download: true,
            header: true,
            delimiter: ";",
            skipEmptyLines: true,
            complete: (results) => {
              console.log('✅ Загружено продуктов из CSV:', results.data.length);
              commit('SET_PRODUCTS', results.data);
            },
            error: (error) => {
              console.error('❌ Ошибка загрузки products.csv:', error);
            }
          });
          return;
        }
        
        const products = await response.json();
        console.log('✅ Загружено продуктов из JSON:', products.length);
        commit('SET_PRODUCTS', products);
        
      } catch (e) {
        console.error('❌ Ошибка загрузки products-offline.json:', e.message);
        // Фоллбэк на CSV при ошибке
        Papa.parse('/data/products.csv', {
          download: true,
          header: true,
          delimiter: ";",
          skipEmptyLines: true,
          complete: (results) => {
            console.log('✅ Загружено продуктов из CSV (fallback):', results.data.length);
            commit('SET_PRODUCTS', results.data);
          },
          error: (error) => {
            console.error('❌ Ошибка загрузки products.csv (fallback):', error);
          }
        });
      }
    },
    
    async fetchCurrentUser({ commit, state }) {
      if (!state.token) return null;
      
      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${state.token}`
          }
        });
        
        if (response.ok) {
          const userData = await response.json();
          commit('SET_USER', userData);
          localStorage.setItem('user', JSON.stringify(userData));
          return userData;
        }
      } catch (e) {
        console.error('❌ Ошибка получения данных пользователя:', e);
      }
      return null;
    },
    
    loadNutrientLosses({ commit }) {
      // Потери пока загружаем из CSV (если нужно, можно тоже сделать JSON-версию)
      Papa.parse('/data/nutrient_losses.csv', {
        download: true,
        header: true,
        delimiter: ";",
        skipEmptyLines: true,
        complete: (results) => {
          console.log('✅ Загружено записей о потерях:', results.data.length);
          commit('SET_NUTRIENT_LOSSES', results.data);
        },
        error: (error) => {
          console.error('❌ Ошибка загрузки nutrient_losses.csv:', error);
        }
      });
    },
    
    async loadAllData({ dispatch }) {
      await Promise.all([
        dispatch('loadProducts'),
        dispatch('loadNutrientLosses')
      ]);
      console.log('🎉 Все данные загружены');
    }
  },
  
  getters: {
    getNutrientLosses: (state) => (nutrientKey, method = 'mo') => {
      const losses = state.nutrientLosses[nutrientKey];
      if (!losses) return { min: 0, max: 0, description: 'Данные отсутствуют' };
      return losses[method] || { min: 0, max: 0, description: 'Данные отсутствуют для метода' };
    },
    
    getAverageNutrientLoss: (state, getters) => (nutrientKey, method = 'mo') => {
      const loss = getters.getNutrientLosses(nutrientKey, method);
      return (loss.min + loss.max) / 2;
    },
    
    getLossesKeys: (state) => Object.keys(state.nutrientLosses),
    isAuthenticated: state => !!state.token && !!state.user,
    currentUser: state => state.user,
    authToken: state => state.token,
    userRole: state => state.user?.role || 'guest',
    isAdmin: state => state.user?.role === 'admin',
    isUser: state => state.user?.role === 'user'
  }
});