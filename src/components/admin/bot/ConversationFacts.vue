<script setup lang="ts">
import { computed } from 'vue'
import type { BotConversation } from '@/services/bot'
import { ORDER_STATUS_LABEL } from '@/services/orders'
import { FUNNEL, paymentLabel, stageMeta } from '@/components/admin/bot/botLabels'

// Avance del cliente en el embudo y lo que el bot sabe de él: carrito, datos y pedidos.
const props = defineProps<{ conversation: BotConversation }>()

const state = computed(() => props.conversation.state)
const funnelIndex = computed(() => FUNNEL.indexOf(state.value.stage))
const customerData = computed(() => [
  { key: 'name', icon: 'fa-solid fa-user', value: state.value.customerName || 'Falta nombre', missing: !state.value.customerName },
  { key: 'email', icon: 'fa-solid fa-envelope', value: state.value.customerEmail || 'Falta correo', missing: !state.value.customerEmail },
  { key: 'address', icon: 'fa-solid fa-location-dot', value: state.value.address || 'Falta dirección', missing: !state.value.address },
  { key: 'payment', icon: 'fa-solid fa-credit-card', value: paymentLabel(state.value.paymentMethod), missing: !state.value.paymentMethod },
])
</script>

<template>
  <ol class="funnel" aria-label="Avance del cliente">
    <li
      v-for="(stage, index) in FUNNEL"
      :key="stage"
      :class="{ done: index < funnelIndex, current: index === funnelIndex }"
      :title="stageMeta(stage).label"
    >
      <i :class="stageMeta(stage).icon" aria-hidden="true"></i>
      <span>{{ stageMeta(stage).label }}</span>
    </li>
  </ol>

  <div class="facts">
    <div class="fact">
      <span>Paso actual</span>
      <strong><i :class="stageMeta(state.stage).icon" aria-hidden="true"></i> {{ stageMeta(state.stage).label }}</strong>
    </div>
    <div class="fact">
      <span>Carrito</span>
      <strong v-if="state.cart.length">
        {{ state.cart.length }} {{ state.cart.length === 1 ? 'producto' : 'productos' }} · ${{ state.cartTotal.toFixed(2) }}
      </strong>
      <strong v-else class="muted">Vacío</strong>
      <ul v-if="state.cart.length">
        <li v-for="line in state.cart" :key="line.productId">{{ line.quantity }} × {{ line.name }}</li>
      </ul>
    </div>
    <div class="fact">
      <span>Datos del cliente</span>
      <ul>
        <li v-for="item in customerData" :key="item.key" :class="{ missing: item.missing }">
          <i :class="item.icon" aria-hidden="true"></i> {{ item.value }}
        </li>
      </ul>
    </div>
    <div class="fact">
      <span>Pedidos de este número</span>
      <ul v-if="conversation.orders.length">
        <li v-for="order in conversation.orders.slice(0, 4)" :key="order._id">
          <router-link :to="{ name: 'AdminOrders', query: { search: order.orderNumber || order._id } }" class="order-link">
            {{ order.orderNumber || order._id.slice(-6).toUpperCase() }}
          </router-link>
          · ${{ order.totalAmount.toFixed(2) }} · {{ ORDER_STATUS_LABEL[order.status] ?? order.status }}
          <template v-if="order.transfer?.status === 'in_review'">
            · <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> comprobante
          </template>
        </li>
      </ul>
      <strong v-else class="muted">Ninguno</strong>
    </div>
  </div>
</template>

<style scoped lang="scss">
.funnel {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;

  li {
    @include row(6px);
    flex: none;
    min-height: 30px;
    padding: 4px 10px;
    border-radius: $radius-pill;
    background: $surface-sunken;
    color: $text-muted;
    font-size: $admin-text-xs;
    white-space: nowrap;

    span {
      display: none;
    }
  }

  .done {
    background: $success-100;
    color: $success-500;
  }

  .current {
    background: $key-900;
    color: $text-on-dark;
    font-weight: $weight-semibold;

    i {
      color: $cyan-soft;
    }

    span {
      display: inline;
    }
  }
}

.facts {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.fact {
  @include stack(6px);
  flex: 1 1 150px;
  min-width: 0;
  padding: $space-3 $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-page;
  font-size: $admin-text-sm;

  > span {
    @include admin-label($text-muted);
  }

  strong {
    @include row(6px);
    color: $text-strong;
    font-size: $admin-text-md;

    i {
      color: $cyan-deep;
    }
  }

  ul {
    @include stack(4px);
    color: $text-body;
    overflow-wrap: anywhere;
  }

  li > i {
    width: 1.1em;
    color: $text-muted;
    font-size: $admin-text-xs;
  }

  .missing {
    color: $text-muted;
  }

  .muted {
    color: $text-muted;
    font-weight: $weight-medium;
  }
}

.order-link {
  color: $cyan-dark;
  font-family: $font-mono;
  font-weight: $weight-semibold;
  @include focus-ring;
}

@include from($bp-md) {
  .fact ul {
    max-height: 92px;
    overflow-y: auto;
  }
}
</style>
