<template>
  <div class="summary-block">
    <div class="summary-info">
      <div class="info-item">
        <span class="label">Общий вес сырья:</span>
        <span class="value">{{ totalRawWeight }} г</span>
      </div>
      <div class="info-item">
        <span class="label">Вес после обработки:</span>
        <span class="value">{{ totalWeight }} г</span>
      </div>
      <div class="info-item loss-item">
        <span class="label">
          {{ hasAbsorption ? 'Прирост массы:' : 'Общие потери массы:' }}
        </span>
        <span 
          class="value" 
          :class="{ 'gain-value': massChange > 0, 'loss-value': massChange < 0 }"
        >
          {{ massChange > 0 ? '+' : '' }}{{ totalMassLossPercent }}%
        </span>
      </div>
      <div class="info-item">
        <span class="label">Выход 1 порции (с учетом 1% потерь):</span>
        <span class="value portion-value">{{ portionOutput }} г</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SummaryInfo',
  props: {
    totalRawWeight: Number,
    totalWeight: Number,
    totalMassLossPercent: Number,
    portionOutput: Number
  }, 
  computed: {
    // Определяем знак для стилизации
    massChange() {
      return this.totalMassLossPercent;
    },
    hasAbsorption() {
      return this.totalMassLossPercent > 0;
    }
  }
}
</script>

<style scoped>
.summary-block {
  margin-top: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.summary-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #e0e0e0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item .label {
  font-weight: 500;
  color: #555;
}

.info-item .value {
  font-weight: 600;
  color: #333;
}

.loss-item .value {
  color: #dc3545;
  font-weight: 700;
}

.loss-value {
  color: #dc3545 !important;
}
/* Новый стиль для прироста */
.gain-value {
  color: #28a745 !important; /* Зелёный для набора массы */
}
.portion-value {
  color: #28a745 !important;
  font-size: 18px;
  font-weight: 700;
}
</style>