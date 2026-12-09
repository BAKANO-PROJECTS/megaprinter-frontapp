<script setup lang="ts">
import { orderStatusMeta, type OrderStatus } from '@/services/orders'

// Camino del pedido: pasos hechos, actual y pendientes (en gris si está cancelado).
const props = defineProps<{ path: OrderStatus[]; currentIndex: number; cancelled: boolean }>()

const stepState = (index: number) => {
  if (props.cancelled) return 'muted'
  if (index < props.currentIndex) return 'done'
  if (index === props.currentIndex) return 'current'
  return 'upcoming'
}
</script>

<template>
  <ol class="timeline" :class="{ cancelled }">
    <li v-for="(status, index) in path" :key="status" :class="stepState(index)">
      <span class="dot"><i :class="orderStatusMeta(status).icon" aria-hidden="true"></i></span>
      <span class="step-copy">
        <strong>{{ orderStatusMeta(status).label }}</strong>
        <small>{{ orderStatusMeta(status).description }}</small>
      </span>
    </li>
  </ol>
</template>

<style scoped lang="scss">
.timeline {
  @include stack($space-3);

  li {
    @include row($space-3, flex-start);
  }

  .dot {
    display: flex;
    width: 34px;
    height: 34px;
    flex: none;
    align-items: center;
    justify-content: center;
    border: 1px solid $border-strong;
    border-radius: $radius-pill;
    background: $surface-card;
    color: $text-muted;
    font-size: $admin-text-sm;
  }

  .step-copy {
    @include stack(2px);
    padding-top: 5px;

    strong {
      font-size: $admin-text-md;
    }

    small {
      color: $text-muted;
      font-size: $admin-text-xs;
      line-height: 1.4;
    }
  }

  .done .dot {
    border-color: $success-500;
    background: $success-100;
    color: $success-500;
  }

  .current .dot {
    border-color: $cyan;
    background: $cyan;
    color: $key-900;
    box-shadow: $shadow-brand;
  }

  .current strong {
    color: $cyan-dark;
  }

  // Pasos que faltan: grises pero legibles (antes con opacity quedaban ilegibles).
  .upcoming,
  .muted {
    .dot {
      border-style: dashed;
    }

    strong {
      color: $text-body;
    }
  }
}

@include from($bp-md) {
  .timeline {
    flex-direction: row;
    align-items: flex-start;

    li {
      flex: 1;
      flex-direction: column;
      align-items: flex-start;
      gap: $space-2;
      position: relative;
      padding-right: $space-3;
    }

    // Conector entre pasos, solo entre etapas hermanas.
    li + li::before {
      content: '';
      position: absolute;
      top: 17px;
      right: calc(100% - #{$space-2});
      width: $space-4;
      height: 1px;
      background: $border-strong;
    }

    .step-copy {
      padding-top: 0;
    }
  }
}
</style>
