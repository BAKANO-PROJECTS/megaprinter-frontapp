<script setup lang="ts">
import OrderStatusBadge from '@/components/admin/OrderStatusBadge.vue'
import type { Order } from '@/services/orders'
import { formatMoney, fromBot, orderCode, sourceIcon, sourceLabel } from '@/components/admin/orderHelpers'

// Cabecera del pedido: origen, estado, canal y total de un vistazo.
defineProps<{ order: Order }>()
</script>

<template>
  <section class="hero">
    <span class="source" :class="order.source"><i :class="sourceIcon(order.source)" aria-hidden="true"></i></span>
    <div class="hero-copy">
      <p class="hero-label"><span class="mono">{{ orderCode(order) }}</span> · {{ sourceLabel(order.source) }}</p>
      <div class="hero-badges">
        <OrderStatusBadge :status="order.status" />
        <span class="channel-tag">
          <i :class="fromBot(order) ? 'fa-solid fa-robot' : 'fa-solid fa-globe'" aria-hidden="true"></i>
          {{ fromBot(order) ? 'Bot de WhatsApp' : 'Tienda web' }}
        </span>
      </div>
    </div>
    <div class="hero-total">
      <span>Total</span>
      <strong>{{ formatMoney(order.totalAmount) }}</strong>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3 $space-4;
  padding: $space-4;
  border-radius: $radius-lg;
  background: $surface-sunken;
}

.hero-copy {
  @include stack($space-2);
  flex: 1 1 200px;
  min-width: 0;
}

.hero-label {
  color: $text-body;
  font-size: $admin-text-sm;

  .mono {
    @include mono-data($text-strong, $admin-text-sm);
    font-weight: $weight-medium;
  }
}

.hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.channel-tag {
  @include admin-badge($text-body, $surface-card);
}

.hero-total {
  @include stack(2px);
  align-items: flex-end;
  margin-left: auto;

  span {
    @include admin-label($text-muted);
  }

  strong {
    @include price(1.6rem);
    font-weight: $weight-bold;
  }
}

.source {
  display: flex;
  width: 48px;
  height: 48px;
  font-size: 1.1rem;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-sm;

  &.whatsapp {
    background: $accent-100;
    color: $accent-600;
  }

  &.payphone {
    background: $brand-100;
    color: $brand-600;
  }

  &.transfer {
    background: $warning-100;
    color: $warning-500;
  }
}

@include from($bp-md) {
  .hero {
    padding: $space-4 $space-5;
  }
}
</style>
