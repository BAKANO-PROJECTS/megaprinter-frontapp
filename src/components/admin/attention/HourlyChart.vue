<script setup lang="ts">
import { computed } from 'vue'
import AttentionPanel from './AttentionPanel.vue'

// Mensajes por hora del día, en barras.
const props = defineProps<{ hourly: number[]; date: string }>()

const maxHour = computed(() => Math.max(1, ...(props.hourly.length ? props.hourly : [0])))
// Solo las horas con movimiento del día (de 7:00 a 22:00 siempre se muestran).
const hours = computed(() =>
  props.hourly.map((count, hour) => ({ hour, count })).filter((item) => item.count > 0 || (item.hour >= 7 && item.hour <= 22)),
)
</script>

<template>
  <AttentionPanel title="Mensajes por hora" icon="fa-solid fa-chart-column">
    <div class="bars" role="img" :aria-label="`Mensajes por hora del ${date}`">
      <div v-for="item in hours" :key="item.hour" class="bar" :title="`${item.hour}:00 · ${item.count} mensajes`">
        <span class="count">{{ item.count || '' }}</span>
        <span class="fill" :style="{ height: `${(item.count / maxHour) * 100}%` }"></span>
        <span class="hour">{{ item.hour }}</span>
      </div>
    </div>
  </AttentionPanel>
</template>

<style scoped lang="scss">
.bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 220px;
  padding: $space-5 $space-5 $space-3;
  overflow-x: auto;
}

.bar {
  display: flex;
  flex: 1 0 18px;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  height: 100%;

  .fill {
    width: 100%;
    min-height: 2px;
    border-radius: 4px 4px 0 0;
    background: $cyan;
  }

  .count {
    @include mono-data($text-body, $admin-text-xs);
  }

  .hour {
    @include mono-data($text-muted, $admin-text-xs);
  }
}
</style>
