<script setup lang="ts">
import BaseDatePicker from '@/components/ui/BaseDatePicker.vue'
import type { CrmHealth } from '@/services/reports'
import { ecuadorDate } from '@/composables/bot/useAttentionReport'

// Día del reporte (anterior, calendario, siguiente) y si el CRM está conectado.
defineProps<{ isToday: boolean; dayLabel: string; crm: CrmHealth | null }>()
const date = defineModel<string>({ required: true })
const emit = defineEmits<{ shift: [days: number] }>()
</script>

<template>
  <section class="toolbar" aria-label="Día del reporte">
    <div class="day-picker">
      <button type="button" class="nav" aria-label="Día anterior" @click="emit('shift', -1)">
        <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
      </button>
      <BaseDatePicker v-model="date" class="date" aria-label="Fecha del reporte" placeholder="Elige un día" :max="ecuadorDate()" />
      <button type="button" class="nav" aria-label="Día siguiente" :disabled="isToday" @click="emit('shift', 1)">
        <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </button>
    </div>
    <p class="day-label">{{ dayLabel }}<template v-if="isToday"> · hasta ahora</template></p>
    <span v-if="crm" class="crm" :class="{ ok: crm.ok }">
      <i :class="crm.ok ? 'fa-solid fa-plug-circle-check' : 'fa-solid fa-plug-circle-xmark'" aria-hidden="true"></i>
      {{ crm.ok ? 'CRM conectado' : 'CRM sin conectar' }}
    </span>
  </section>
</template>

<style scoped lang="scss">
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3;
}

.day-picker {
  display: flex;
  width: 100%;
  align-items: center;
  gap: $space-2;

  .date {
    min-width: 0;
    flex: 1;
  }
}

.nav {
  display: flex;
  width: 44px;
  height: 44px;
  flex: none;
  align-items: center;
  justify-content: center;
  border: 1px solid $border-strong;
  border-radius: $radius-sm;
  background: $surface-card;
  color: $text-strong;
  cursor: pointer;
  @include focus-ring;

  &:disabled {
    color: $text-muted;
    cursor: not-allowed;
  }
}

.day-label {
  color: $text-body;
  font-size: $admin-text-md;
}

.crm {
  @include admin-badge($danger-500, $danger-100);
  margin-left: auto;

  &.ok {
    background: $success-100;
    color: $success-500;
  }
}

@include from($bp-md) {
  .day-picker {
    width: auto;

    .date {
      width: 220px;
      flex: none;
    }
  }
}
</style>
