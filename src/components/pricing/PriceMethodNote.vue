<script setup lang="ts">
import { computed } from 'vue'
import { CARD_SURCHARGE_LABEL, CASH_PRICE_LABEL, cardTotal } from '@/config/payments'

/** Debajo de cada precio: es en efectivo o transferencia; con tarjeta, +8%. */
const props = withDefaults(defineProps<{ price: number; detailed?: boolean }>(), { detailed: false })
const withCard = computed(() => cardTotal(props.price).toFixed(2))
</script>

<template>
  <span class="price-note">
    <span><i class="fa-solid fa-money-bill-wave" aria-hidden="true"></i> {{ CASH_PRICE_LABEL }}</span>
    <span class="card">
      <i class="fa-regular fa-credit-card" aria-hidden="true"></i>
      {{ detailed ? `Con tarjeta: $${withCard} (+${CARD_SURCHARGE_LABEL})` : `Tarjeta +${CARD_SURCHARGE_LABEL}` }}
    </span>
  </span>
</template>

<style scoped lang="scss">
.price-note {
  display: flex;
  flex-wrap: wrap;
  gap: 2px $space-2;
  color: $text-body;
  font-size: $text-caption;
  line-height: 1.35;

  span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  i {
    color: $text-muted;
  }

  .card {
    color: $text-muted;
  }
}
</style>
