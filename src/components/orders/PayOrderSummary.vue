<script setup lang="ts">
import type { OrderItem } from '@/services/orders'

// Resumen de líneas del pedido con el total a pagar.
defineProps<{ items: OrderItem[]; total: number }>()

const money = (value: number) => `$${value.toFixed(2)}`
</script>

<template>
  <section class="summary" aria-label="Resumen del pedido">
    <div v-for="item in items" :key="item.name" class="line">
      <span class="name">{{ item.quantity }} × {{ item.name }}</span>
      <span class="amount">{{ money(item.price * item.quantity) }}</span>
    </div>
    <div class="line total">
      <span class="name">Total a pagar</span>
      <span class="amount">{{ money(total) }}</span>
    </div>
  </section>
</template>

<style scoped lang="scss">
.summary {
  display: flex;
  flex-direction: column;
  border: 1px solid $border-subtle;
  border-radius: $radius-sm;
}

.line {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: $space-3;
  padding: $space-3 $space-4;
  border-top: 1px solid $border-subtle;
  font-size: $text-body-sm;

  &:first-child {
    border-top: 0;
  }

  .name {
    min-width: 0;
  }

  .amount {
    @include mono-data($text-strong, $text-caption);
    flex: none;
  }

  &.total {
    background: $surface-sunken;
    font-weight: $weight-semibold;

    .amount {
      @include price(1.2rem);
    }
  }
}
</style>
