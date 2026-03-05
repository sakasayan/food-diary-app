<template>
  <div>
    <AddButton @click="openAddModal" />
    <!-- Кнопка открытия админ-панели (только для админа) -->
    <button 
      v-if="isAdmin && !showAdminPanel" 
      @click="showAdminPanel = true"
      class="admin-toggle-btn"
    >
      ⚙️
    </button>
     <!-- ⭐ АДМИН-ПАНЕЛЬ (только для админа) -->
    <AdminPanel 
      v-if="isAdmin && showAdminPanel" 
      @close="showAdminPanel = false" 
    />
    <DateToggle 
      v-if="uniqueDates.length > 0"
      :dates="uniqueDates" 
      :selectedDate="currentDate" 
      @update:selectedDate="setCurrentDate" 
    />
    <div v-if="groupedEntries.length > 0">      
      <MealCard 
        v-for="group in groupedEntries" :key="group.id" :group="group" @edit="editEntry" @delete="confirmDelete" />
      <NutritionSummary 
        v-if="totalNutrients.totalKcal > 0" 
        :totalNutrients="totalNutrients" 
      />
    </div>
    <div v-else class="empty-list text-center py-20">
      Дневник пуст. Нажмите на плюс, чтобы добавить еду.
    </div>
    <AddEntryModal 
      v-if="showModal" 
      :edit-data="selectedEntry" 
      @close="closeModal" 
    />
  </div>
</template>

<script>
import AddEntryModal from '../components/AddEntryModal.vue';
import MealCard from '../components/MealCard.vue';
import AddButton from '../components/AddButton.vue'; 
import NutritionSummary from '@/components/NutritionSummary.vue';
import DateToggle from '@/components/DateToggle.vue'; 
import { mapGetters } from 'vuex';
import AdminPanel from '@/components/admin/AdminPanel.vue'; // ⭐ Импортируем


export default {
  components: { AddEntryModal, AdminPanel, MealCard, AddButton, NutritionSummary, DateToggle },
  data() {
    return {
      showModal: false,
      selectedEntry: null,
      currentDate: "",
      showAdminPanel: false,
    };
  },
  mounted() {
    const firstDate = this.uniqueDates[0];
    if (firstDate) {
      this.currentDate = firstDate;
    } else {
      // если дат нет, можно оставить пустую строку или поставить ''
      this.currentDate = '';
    }
  },
  computed: {
    ...mapGetters(['isAuthenticated', 'currentUser']),
    isAdmin() {
      return this.isAuthenticated && this.currentUser?.role === 'admin';
    },
    groupedEntries() {
      const entries = this.$store.state.entries;
      const groups = {};
      entries.forEach(entry => {
        const key = `${entry.date}_${entry.category}`;
        if (!groups[key]) {
          groups[key] = {
            id: key,
            category: entry.category,
            date: entry.date,
            items: [],
            totalKcal: 0,
            totalB: 0,
            totalJ: 0,
            totalU: 0,
            vitamins: {},
            minerals: {},
          };
        }
        const kcal = (entry.product.kcal * entry.weight) / 100;
        const b = (entry.product.protein * entry.weight) / 100;
        const j = (entry.product.fat * entry.weight) / 100;
        const u = (entry.product.carbs * entry.weight) / 100;
        groups[key].items.push({...entry, kcal, b, j, u});
        groups[key].totalKcal += kcal;
        groups[key].totalB += b;
        groups[key].totalJ += j;
        groups[key].totalU += u;
        for (const [vitamin, value] of Object.entries(entry.product.vitamins)) {
          groups[key].vitamins[vitamin] = (groups[key].vitamins[vitamin] || 0) + value;
        }
        for (const [mineral, value] of Object.entries(entry.product.minerals)) {
          groups[key].minerals[mineral] = (groups[key].minerals[mineral] || 0) + value;
        }
      });
      // Фильтр по текущей дате
      const dateFilter = this.currentDate;
      return Object.values(groups)
        .filter(group => !dateFilter || group.date === dateFilter)
        .sort((a, b) => (b.items[0]?.id ?? 0) - (a.items[0]?.id ?? 0));
    },
    uniqueDates() {
      const entries = this.$store.state.entries;
      const dates = new Set(entries.map(entry => entry.date));
      // Возвращаем отсортированный массив дат
      return Array.from(dates).sort((a,b) => (a > b ? 1 : -1));
    },
    totalNutrients() {
      return this.calculateTotalNutrients();
    }
  },
  methods: {
    calculateTotalNutrients() {
      let totalB = 0, totalJ = 0, totalU = 0, totalKcal = 0;
      const vitamins = {};
      const minerals = {};
      this.groupedEntries.forEach(group => {
        totalB += group.totalB || 0;
        totalJ += group.totalJ || 0;
        totalU += group.totalU || 0;
        totalKcal += group.totalKcal || 0;
        for (const [key, value] of Object.entries(group.vitamins)) {
          vitamins[key] = (vitamins[key] || 0) + value;
        }
        for (const [key, value] of Object.entries(group.minerals)) {
          minerals[key] = (minerals[key] || 0) + value;
        }
      });
      return { totalB, totalJ, totalU, totalKcal, vitamins, minerals };
    },
    setCurrentDate(date) {
      this.currentDate = date;
    },
    openAddModal() {
      this.selectedEntry = null;
      this.showModal = true;
    },
    editEntry(item) {
      this.selectedEntry = JSON.parse(JSON.stringify(item));
      this.showModal = true;
    },
    closeModal() {
      this.showModal = false;
      this.selectedEntry = null;
    },
    confirmDelete(id) {
      if (confirm('Удалить этот продукт из приема пищи?')) {
        this.$store.commit('DELETE_ENTRY', id);
      }
    }
  }
}
</script>

<style scoped>
.empty-list {
  height: 78vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
.admin-toggle-btn {
  position: fixed;
  bottom: 5rem;
  left: 1rem;
  color: white;
  border: none;
  border-radius: 0.5rem;
  padding: 0.5rem 1rem;
  font-weight: 600;
  cursor: pointer;
  z-index: 50;
  box-shadow: 0 3px 10px var(--hover);
}
.admin-toggle-btn:hover {
  background: var(--warn);
}
</style>