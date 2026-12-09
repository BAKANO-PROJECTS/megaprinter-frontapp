<script setup lang="ts">
import { computed } from 'vue'
import type { AttentionReport } from '@/services/reports'

// Los cinco totales del día: quién escribió, qué resolvió Mila y quién esperó a una persona.
const props = defineProps<{ totals: AttentionReport['totals'] }>()

const botRate = computed(() =>
  props.totals.conversations ? Math.round((props.totals.botOnly / props.totals.conversations) * 100) : 0,
)
</script>

<template>
  <section class="kpis" aria-label="Totales del día">
    <div class="kpi">
      <strong>{{ totals.conversations }}</strong><span>Personas escribieron</span><small>{{ totals.messages }} mensajes</small>
    </div>
    <div class="kpi">
      <strong>{{ totals.botOnly }}</strong><span>Resolvió Mila sola</span><small>{{ botRate }}% de los chats</small>
    </div>
    <div class="kpi">
      <strong>{{ totals.handoffs }}</strong><span>Pidieron una persona</span>
      <small>{{ totals.tickets }} tickets · {{ totals.orders }} pedidos</small>
    </div>
    <div class="kpi" :class="{ good: totals.attended > 0 }">
      <strong>{{ totals.attended }}</strong><span>Asesor respondió</span>
      <small>{{ totals.avgResponseMinutes != null ? `${totals.avgResponseMinutes} min en promedio` : 'Sin datos del CRM' }}</small>
    </div>
    <div class="kpi" :class="{ bad: totals.unattended > 0 }">
      <strong>{{ totals.unattended }}</strong><span>Sin atender</span><small>{{ totals.unknown }} sin confirmar</small>
    </div>
  </section>
</template>

<style scoped lang="scss">
.kpis {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.kpi {
  @include stack(2px);
  flex: 1 1 150px;
  padding: $space-4 $space-5;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;

  strong {
    color: $text-strong;
    font-family: $font-display;
    font-size: 2rem;
    font-weight: $weight-black;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  span {
    color: $text-strong;
    font-size: $admin-text-md;
    font-weight: $weight-semibold;
  }

  small {
    color: $text-muted;
    font-size: $admin-text-xs;
  }

  &.good {
    border-color: rgba($ok, 0.35);
    background: $ok-wash;

    strong {
      color: $ok;
    }
  }

  &.bad {
    border-color: rgba($danger, 0.35);
    background: $danger-wash;

    strong {
      color: $danger;
    }
  }
}
</style>
