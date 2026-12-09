<script setup lang="ts">
import OrderPanel from '@/components/admin/orders/OrderPanel.vue'
import type { Order } from '@/services/orders'
import { formatMoney } from '@/components/admin/orderHelpers'

defineProps<{ order: Order }>()
</script>

<template>
  <OrderPanel icon="fa-solid fa-box" title="Artículos">
    <div class="items">
      <div class="row head">
        <span class="name">Producto</span>
        <span class="qty">Cant.</span>
        <span class="unit">Unitario</span>
        <span class="sub">Subtotal</span>
      </div>
      <div v-for="item in order.items" :key="item.name" class="row">
        <span class="name">{{ item.name }}</span>
        <span class="qty">{{ item.quantity }}</span>
        <span class="unit">{{ formatMoney(item.price) }}</span>
        <span class="sub">{{ formatMoney(item.price * item.quantity) }}</span>
      </div>
      <div class="row total">
        <span class="name">Total</span>
        <span class="sub">{{ formatMoney(order.totalAmount) }}</span>
      </div>
    </div>
  </OrderPanel>
</template>

<style scoped lang="scss">
.items {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2 $space-3;
  padding: $space-3 $space-4;
  border-top: 1px solid $border-subtle;
  font-size: $admin-text-md;

  &:first-child {
    border-top: 0;
  }

  .name {
    flex: 1 1 100%;
    min-width: 0;
    font-weight: $weight-medium;
  }

  .qty,
  .unit,
  .sub {
    @include mono-data($text-body, $admin-text-sm);
  }

  .sub {
    margin-left: auto;
    color: $text-strong;
  }

  &.head {
    display: none;
  }

  &.total {
    background: $surface-sunken;
    font-weight: $weight-semibold;

    .sub {
      @include price(1.15rem);
    }
  }
}

@include from($bp-md) {
  .row {
    flex-wrap: nowrap;

    .name {
      flex: 1 1 auto;
    }

    .qty {
      width: 56px;
      text-align: center;
    }

    .unit,
    .sub {
      width: 110px;
      margin-left: 0;
      text-align: right;
    }

    &.head {
      display: flex;
      background: $surface-sunken;

      span {
        @include admin-label;
      }
    }

    &.total .name {
      text-align: right;
    }
  }
}
</style>
