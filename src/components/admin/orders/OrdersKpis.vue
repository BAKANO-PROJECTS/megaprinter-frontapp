<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import { formatMoney } from '@/components/admin/orderHelpers'

// Resumen del panel de pedidos. Las dos primeras tarjetas son atajos de filtro.
defineProps<{
  loading: boolean
  reviewCount: number
  toPrepareCount: number
  openCount: number
  monthSales: number
  reviewOnly: boolean
  paidActive: boolean
}>()
const emit = defineEmits<{ toggleReview: []; togglePaid: [] }>()
</script>

<template>
  <section class="kpis" aria-label="Resumen de pedidos" :aria-busy="loading">
    <button
      type="button"
      class="kpi warn"
      :class="{ active: reviewOnly, idle: !reviewCount }"
      :aria-pressed="reviewOnly"
      @click="emit('toggleReview')"
    >
      <span class="kpi-icon"><i class="fa-solid fa-magnifying-glass-dollar" aria-hidden="true"></i></span>
      <span class="kpi-copy">
        <BaseSkeleton v-if="loading" width="44px" height="26px" />
        <strong v-else>{{ reviewCount }}</strong>
        <span>{{ reviewOnly ? 'Viendo comprobantes · quitar filtro' : 'Comprobantes por revisar' }}</span>
      </span>
    </button>
    <button
      type="button"
      class="kpi ok"
      :class="{ active: paidActive, idle: !toPrepareCount }"
      :aria-pressed="paidActive"
      @click="emit('togglePaid')"
    >
      <span class="kpi-icon"><i class="fa-solid fa-box-open" aria-hidden="true"></i></span>
      <span class="kpi-copy">
        <BaseSkeleton v-if="loading" width="44px" height="26px" />
        <strong v-else>{{ toPrepareCount }}</strong>
        <span>Pagados por preparar</span>
      </span>
    </button>
    <div class="kpi">
      <span class="kpi-icon"><i class="fa-solid fa-receipt" aria-hidden="true"></i></span>
      <span class="kpi-copy">
        <BaseSkeleton v-if="loading" width="44px" height="26px" />
        <strong v-else>{{ openCount }}</strong>
        <span>Pedidos abiertos</span>
      </span>
    </div>
    <div class="kpi">
      <span class="kpi-icon"><i class="fa-solid fa-sack-dollar" aria-hidden="true"></i></span>
      <span class="kpi-copy">
        <BaseSkeleton v-if="loading" width="96px" height="26px" />
        <strong v-else>{{ formatMoney(monthSales) }}</strong>
        <span>Cobrado este mes</span>
      </span>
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
  @include row($space-3);
  flex: 1 1 150px;
  min-width: 0;
  padding: $space-3 $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
  box-shadow: $shadow-xs;
  color: $text-strong;
  font: inherit;
  text-align: left;
}

button.kpi {
  cursor: pointer;
  transition: border-color $duration-base $ease-out, box-shadow $duration-base $ease-out, transform $duration-base $ease-out;
  @include focus-ring;

  @media (hover: hover) {
    &:hover {
      box-shadow: $shadow-md;
      transform: translateY(-1px);
    }
  }
}

// En el celular el icono se oculta: dos tarjetas por fila sin apretar el número.
.kpi-icon {
  display: none;
  width: 44px;
  height: 44px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-md;
  background: $surface-sunken;
  color: $text-body;
  font-size: 1.05rem;
}

.kpi-copy {
  @include stack(2px);
  min-width: 0;

  strong {
    font-family: $font-display;
    font-size: 1.4rem;
    font-weight: $weight-black;
    line-height: 1.1;
    letter-spacing: $tracking-display;
    font-variant-numeric: tabular-nums;
  }

  > span {
    color: $text-body;
    font-size: $admin-text-sm;
  }
}

.kpi.warn {
  border-color: rgba($yellow-deep, 0.35);
  background: $yellow-wash;

  .kpi-icon {
    background: rgba($yellow, 0.35);
    color: $yellow-deep;
  }

  strong {
    color: $yellow-deep;
  }

  &.active {
    border-color: $yellow-deep;
    box-shadow: 0 0 0 3px rgba($yellow-deep, 0.2);
  }
}

.kpi.ok {
  border-color: rgba($ok, 0.3);
  background: $ok-wash;

  .kpi-icon {
    background: rgba($ok, 0.14);
    color: $ok;
  }

  strong {
    color: $ok;
  }

  &.active {
    border-color: $ok;
    box-shadow: 0 0 0 3px rgba($ok, 0.18);
  }
}

// Sin nada pendiente, la tarjeta de acción se apaga para no llamar la atención.
.kpi.idle:not(.active) {
  border-color: $border-subtle;
  background: $surface-card;

  .kpi-icon {
    background: $surface-sunken;
    color: $text-muted;
  }

  strong {
    color: $text-strong;
  }
}

@include from($bp-md) {
  .kpi {
    flex-basis: 200px;
    padding: $space-4 $space-5;
  }

  .kpi-icon {
    display: flex;
  }

  .kpi-copy strong {
    font-size: 1.6rem;
  }
}
</style>
