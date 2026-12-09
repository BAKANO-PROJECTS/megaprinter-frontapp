<script setup lang="ts">
import { ORDER_STATUSES } from '@/services/orders'

// Pastillas por estado con su conteo; tocar una activa o quita el filtro.
defineProps<{ active: string; total: number; counts: Record<string, number> }>()
const emit = defineEmits<{ select: [status: string] }>()
</script>

<template>
  <section class="status-strip" aria-label="Pedidos por estado">
    <button type="button" class="pill" :class="{ active: active === 'all' }" :aria-pressed="active === 'all'" @click="emit('select', 'all')">
      Todos <strong>{{ total }}</strong>
    </button>
    <button
      v-for="meta in ORDER_STATUSES"
      :key="meta.value"
      type="button"
      class="pill"
      :class="[meta.value, { active: active === meta.value }]"
      :aria-pressed="active === meta.value"
      @click="emit('select', meta.value)"
    >
      <i :class="meta.icon" aria-hidden="true"></i>
      {{ meta.label }}
      <strong>{{ counts[meta.value] ?? 0 }}</strong>
    </button>
  </section>
</template>

<style scoped lang="scss">
// En el celular se deslizan de lado sin mover la página.
.status-strip {
  display: flex;
  gap: $space-2;
  overflow-x: auto;
  margin-inline: calc(-1 * #{$space-4});
  padding: 2px $space-4 $space-1;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.pill {
  @include admin-pill;
  flex: none;

  > i {
    font-size: $admin-text-xs;
  }

  &.paid > i {
    color: $ok;
  }

  &.pending > i {
    color: $yellow-deep;
  }

  &.whatsapp > i {
    color: $magenta;
  }

  &.processing > i,
  &.shipped > i {
    color: $cyan-deep;
  }

  &.cancelled > i {
    color: $danger;
  }

  &.active > i {
    color: inherit;
  }
}

@include from($bp-md) {
  .status-strip {
    flex-wrap: wrap;
    overflow: visible;
    margin-inline: 0;
    padding-inline: 0;
  }
}
</style>
