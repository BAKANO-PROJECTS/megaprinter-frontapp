<script setup lang="ts">
// Panel «Lo más reciente»: últimos pedidos con su estado y monto.
import OrderStatusBadge from '@/components/admin/OrderStatusBadge.vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import type { Order } from '@/services/orders'
import { formatDate, formatMoney, sourceIcon } from '@/components/admin/orderHelpers'
import ActivityRowSkeleton from './ActivityRowSkeleton.vue'
import { activityText, timeAgo } from './dashboardHelpers'

defineProps<{ orders: Order[]; loading?: boolean }>()
</script>

<template>
  <section class="activity">
    <header class="card-head">
      <div>
        <p class="eyebrow"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i> Actividad</p>
        <h2>Lo más reciente</h2>
      </div>
      <router-link :to="{ name: 'AdminOrders' }" class="see-all">
        Ver todos <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
      </router-link>
    </header>

    <ol v-if="loading" class="timeline" role="status" aria-busy="true" aria-label="Preparando la actividad reciente">
      <ActivityRowSkeleton v-for="n in 5" :key="n" :wide="n % 2 === 1" />
    </ol>

    <ol v-else-if="orders.length" class="timeline">
      <li v-for="order in orders" :key="order._id">
        <span class="source-icon" :class="order.source">
          <i :class="sourceIcon(order.source)" aria-hidden="true"></i>
        </span>
        <div class="entry-copy">
          <strong>{{ order.customerName }}</strong>
          <span>{{ activityText(order) }}</span>
          <small>
            <template v-if="order.orderNumber">{{ order.orderNumber }} · </template>
            <time :datetime="order.createdAt" :title="formatDate(order.createdAt)">{{ timeAgo(order.createdAt) }}</time>
          </small>
        </div>
        <div class="entry-amount">
          <strong>{{ formatMoney(order.totalAmount) }}</strong>
          <OrderStatusBadge :status="order.status" />
        </div>
      </li>
    </ol>

    <div v-else class="state">
      <StatePanel
        title="Sin actividad por ahora"
        message="Las nuevas solicitudes aparecerán aquí automáticamente."
        icon="fa-solid fa-chart-simple"
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.activity {
  @include admin-card(0);
  overflow: hidden;

  @include from($bp-lg) {
    flex: 1;
    min-width: 0;
  }
}

.card-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: $space-4;
  padding: $space-5 $space-5 $space-4;
  border-bottom: 1px solid $border-subtle;

  h2 {
    margin-top: $space-1;
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
    line-height: 1.3;
  }
}

.eyebrow {
  @include admin-eyebrow;
}

.see-all {
  @include row($space-2);
  flex: none;
  min-height: 44px;
  padding: 6px 12px;
  border-radius: $radius-pill;
  color: $cyan-deep;
  font-size: $admin-text-sm;
  font-weight: $weight-semibold;
  @include focus-ring;

  &:hover {
    background: $cyan-wash;
  }
}

.timeline {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    @include row($space-3);
    padding: $space-4 $space-5;
    border-bottom: 1px solid $border-subtle;

    &:last-child {
      border-bottom: 0;
    }
  }
}

.source-icon {
  display: flex;
  width: 40px;
  height: 40px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-pill;
  font-size: $admin-text-md;

  &.whatsapp {
    background: rgba($whatsapp, 0.14);
    color: #0d7a3c;
  }

  &.payphone {
    background: $cyan-wash;
    color: $cyan-deep;
  }

  &.transfer {
    background: $yellow-wash;
    color: $yellow-deep;
  }
}

.entry-copy {
  @include stack(2px);
  min-width: 0;
  flex: 1;

  strong {
    @include truncate;
    color: $text-strong;
    font-size: $admin-text-base;
    font-weight: $weight-semibold;
  }

  span {
    color: $text-body;
    font-size: $admin-text-sm;
  }

  small {
    @include mono-data($text-muted, $admin-text-xs);
  }
}

.entry-amount {
  @include stack(6px);
  flex: none;
  align-items: flex-end;

  strong {
    @include mono-data($text-strong, $admin-text-md);
    font-weight: $weight-medium;
  }
}

.state {
  padding: $space-5;
}
</style>
