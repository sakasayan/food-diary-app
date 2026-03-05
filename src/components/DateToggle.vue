<template>
  <div class="date-toggle">
    <button @click="goPrev" class="nav-btn" aria-label="Предыдущая дата">◀</button>
    <button
      v-if="hasDates"
      @click="selectDate('')"
      :class="{ active: selectedDate === '' }"
      class="date-chip"
    >
      Все даты
    </button>
    <button
      v-for="date in visibleDates"
      :key="date"
      @click="selectDate(date)"
      :class="{ active: selectedDate === date }"
      class="date-chip"
    >
      {{ date }}
    </button>
    <button @click="goNext" class="nav-btn" aria-label="Следующая дата">▶</button>
  </div>
</template>

<script>
export default {
  name: 'DateToggle',
  props: {
    dates: {
      type: Array,
      required: true
    },
    selectedDate: {
      type: String,
      default: ''
    }
  },
  computed: {
    hasDates() {
      return this.dates && this.dates.length > 0;
    },
    visibleDates() {
      // Можно заменить на сортировку по датам ISO
      return [...this.dates].sort((a, b) => (a > b ? 1 : -1));
    }
  },
  methods: {
    selectDate(date) {
      this.$emit('update:selectedDate', date);
    },
    goPrev() {
      if (!this.hasDates) return;
      if (this.selectedDate === '' || this.selectedDate == null) {
        this.selectDate(this.visibleDates[0]);
        return;
      }
      const idx = this.visibleDates.indexOf(this.selectedDate);
      const nextIdx = Math.max(0, idx - 1);
      this.selectDate(this.visibleDates[nextIdx]);
    },
    goNext() {
      if (!this.hasDates) return;
      if (this.selectedDate === '' || this.selectedDate == null) {
        this.selectDate(this.visibleDates[0]);
        return;
      }
      const idx = this.visibleDates.indexOf(this.selectedDate);
      const nextIdx = Math.min(this.visibleDates.length - 1, idx + 1);
      this.selectDate(this.visibleDates[nextIdx]);
    }
  }
}
</script>

<style scoped>
.date-toggle {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.date-toggle .date-chip {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  border-color: var(--border);
  background-color: var(--bg);
  color: var(--text-main);
  cursor: pointer;
}
.date-toggle .date-chip.active {
  background-color: var(--bg);
}
.date-toggle .nav-btn {
  background: transparent;
  border: none;
  color: var(--text-main);
  font-size: 1.1rem;
  cursor: pointer;
}
</style>