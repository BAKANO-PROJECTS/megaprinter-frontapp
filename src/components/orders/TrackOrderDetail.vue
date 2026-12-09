<script setup lang="ts">
import { computed } from 'vue'
import type { OrderStatus, TrackedOrder } from '@/services/orders'
import { whatsappLink } from '@/config/brand'
import { date, money, statusText, TRACK_STEPS } from '@/components/orders/trackOrderHelpers'

// Pedido abierto en el seguimiento: avance, envío, pago pendiente y productos.
const props = defineProps<{ order: TrackedOrder }>()
const emit = defineEmits<{ back: [] }>()

const stepIndex = computed(() => TRACK_STEPS.findIndex((step) => step.status === props.order.status))
const reachedAt = (status: OrderStatus) => props.order.statusHistory.filter((entry) => entry.status === status).at(-1)?.at
const needsPayment = computed(() => props.order.status === 'pending')
const supportLink = computed(() => whatsappLink(`Hola Megaprinter, consulto por mi pedido ${props.order.orderNumber ?? ''}`))
</script>

<template>
  <button type="button" class="back" @click="emit('back')">
    <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Buscar otro pedido
  </button>
  <h1>Pedido {{ order.orderNumber }}</h1>
  <p class="lead">Hola {{ order.customerName }}, tu pedido está: <strong>{{ statusText(order) }}</strong></p>

  <ol v-if="order.status !== 'cancelled' && order.status !== 'whatsapp'" class="steps" aria-label="Avance del pedido">
    <li v-for="(step, index) in TRACK_STEPS" :key="step.status" :class="{ done: index < stepIndex, current: index === stepIndex }">
      <span class="dot"><i :class="step.icon" aria-hidden="true"></i></span>
      <span class="copy">
        <strong>{{ step.label }}</strong>
        <small v-if="reachedAt(step.status)">{{ date(reachedAt(step.status)) }}</small>
      </span>
    </li>
  </ol>

  <section v-if="order.shipping" class="shipping" aria-label="Envío">
    <p class="section-title"><i class="fa-solid fa-truck-fast" aria-hidden="true"></i> Datos del envío</p>
    <p v-if="order.shipping.carrier">Transportista: <strong>{{ order.shipping.carrier }}</strong></p>
    <p v-if="order.shipping.trackingNumber">N.º de guía: <strong class="mono">{{ order.shipping.trackingNumber }}</strong></p>
    <a v-if="order.shipping.guideUrl" :href="order.shipping.guideUrl" target="_blank" rel="noopener" class="ghost">
      <i class="fa-solid fa-file-arrow-down" aria-hidden="true"></i> Descargar guía
    </a>
  </section>

  <router-link v-if="needsPayment" :to="{ name: 'PayOrder', params: { token: order.token } }" class="primary">
    <i class="fa-solid fa-lock" aria-hidden="true"></i>
    {{ order.source === 'transfer' ? 'Ver cuenta y subir comprobante' : `Pagar ${money(order.totalAmount)}` }}
  </router-link>

  <section class="summary" aria-label="Productos">
    <div v-for="item in order.items" :key="item.name" class="line">
      <span>{{ item.quantity }} × {{ item.name }}</span>
      <span class="mono">{{ money(item.price * item.quantity) }}</span>
    </div>
    <div class="line total">
      <span>Total</span>
      <span class="mono">{{ money(order.totalAmount) }}</span>
    </div>
  </section>

  <a :href="supportLink" target="_blank" rel="noopener" class="ghost">
    <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Preguntar por WhatsApp
  </a>
</template>

<style scoped lang="scss">
h1 {
  font-size: $text-title;
}

.lead {
  @include body-text($text-body, $text-body-md);
}

.back {
  @include button-ghost;
  align-self: flex-start;
  padding: $space-1 0;
}

.steps {
  @include stack($space-3);

  li {
    @include row($space-3);
    opacity: 0.5;
  }

  .done,
  .current {
    opacity: 1;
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
    font-size: $text-caption;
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
  }

  .copy {
    @include stack(2px);

    strong {
      font-size: $text-body-sm;
    }

    small {
      color: $text-muted;
      font-size: $text-eyebrow;
    }
  }
}

.shipping {
  @include stack($space-2);
  padding: $space-4;
  border: 1px solid $cyan-mist;
  border-radius: $radius-md;
  background: $cyan-wash;
  font-size: $text-body-sm;
}

.section-title {
  @include row($space-2);
  font-weight: $weight-semibold;
}

.mono {
  @include mono-data($text-strong, $text-body-sm);
}

.summary {
  display: flex;
  flex-direction: column;
  border: 1px solid $border-subtle;
  border-radius: $radius-sm;
}

.line {
  display: flex;
  justify-content: space-between;
  gap: $space-3;
  padding: $space-3 $space-4;
  border-top: 1px solid $border-subtle;
  font-size: $text-body-sm;

  &:first-child {
    border-top: 0;
  }

  &.total {
    background: $surface-sunken;
    font-weight: $weight-semibold;
  }
}

.primary {
  @include button-primary;
  justify-content: center;
  min-height: 48px;
}

.ghost {
  @include button-ghost;
  align-self: center;
}
</style>
