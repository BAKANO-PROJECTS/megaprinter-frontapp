<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import PayphoneStage from '@/components/checkout/PayphoneStage.vue'
import PayOrderSummary from '@/components/orders/PayOrderSummary.vue'
import PayOrderSkeleton from '@/components/orders/PayOrderSkeleton.vue'
import PayTransferSection from '@/components/orders/PayTransferSection.vue'
import { usePayOrder } from '@/composables/orders/usePayOrder'
import { usePayphoneCard } from '@/composables/orders/usePayphoneCard'
import { whatsappLink } from '@/config/brand'

/**
 * Enlace privado de pago de un pedido ya creado. Lo abre el cliente desde el
 * bot de WhatsApp (tarjeta o transferencia) o tras elegir transferencia en el
 * checkout web. El token es la unica llave: no se muestran correo ni telefono.
 */

const route = useRoute()
const token = String(route.params.token || '')

const { order, loading, loadError, isPaid, isCancelled, supportLink, load } = usePayOrder(token)
const { showCard, cardReady, cardLoading, cardError, payWithCard } = usePayphoneCard(order, token)

const money = (value: number) => `$${value.toFixed(2)}`
const helpLink = whatsappLink('Hola Megaprinter, no puedo abrir el enlace de pago de mi pedido.')

onMounted(load)
</script>

<template>
  <main class="pay-page">
    <section class="card">
      <header class="card-head">
        <BrandMark size="sm" />
        <p v-if="order" class="eyebrow">Pedido {{ order.orderNumber }}</p>
      </header>

      <PayOrderSkeleton v-if="loading && !order" />

      <StatePanel
        v-else-if="loadError || !order"
        kind="error"
        title="No pudimos abrir tu pedido"
        :message="loadError || 'No encontramos este pedido.'"
        @retry="load"
      >
        <a :href="helpLink" target="_blank" rel="noopener" class="ghost">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Escríbenos por WhatsApp
        </a>
      </StatePanel>

      <template v-else>
        <h1>
          <template v-if="isPaid">¡Pago confirmado!</template>
          <template v-else-if="isCancelled">Pedido cancelado</template>
          <template v-else-if="order.source === 'transfer'">Paga por transferencia</template>
          <template v-else-if="order.source === 'payphone'">Paga tu pedido</template>
          <template v-else>Pedido registrado</template>
        </h1>
        <p class="lead">
          Hola {{ order.customerName.split(' ')[0] }},
          <template v-if="isPaid">recibimos tu pago. Te contactamos para coordinar la entrega.
            <router-link :to="{ name: 'TrackOrder', params: { token } }">Ver el seguimiento</router-link>
          </template>
          <template v-else-if="isCancelled">este pedido fue cancelado. Si es un error, escríbenos.</template>
          <template v-else-if="order.source === 'whatsapp'">un asesor te contactará para coordinar el pago.</template>
          <template v-else>este es el resumen de tu pedido.</template>
        </p>

        <PayOrderSummary :items="order.items" :total="order.totalAmount" />

        <!-- Tarjeta -->
        <template v-if="order.source === 'payphone' && !isPaid">
          <p v-if="cardError" class="notice error" role="alert">
            <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{{ cardError }}
          </p>
          <button v-if="!showCard" type="button" class="primary" :disabled="cardLoading" @click="payWithCard">
            <i :class="cardLoading ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-lock'" aria-hidden="true"></i>
            {{ cardLoading ? 'Preparando pago…' : `Pagar ${money(order.totalAmount)} con tarjeta` }}
          </button>
          <PayphoneStage v-else :ready="cardReady" @back="showCard = false" />
        </template>

        <!-- Transferencia -->
        <PayTransferSection v-if="order.source === 'transfer' && !isPaid && !isCancelled" v-model:order="order" :token="token" />

        <div class="footer-actions">
          <router-link to="/" class="ghost">Volver a la tienda</router-link>
          <a :href="supportLink" target="_blank" rel="noopener" class="ghost">
            <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Ayuda por WhatsApp
          </a>
        </div>
      </template>
    </section>
  </main>
</template>

<style scoped lang="scss">
.pay-page {
  display: flex;
  min-height: 100vh;
  justify-content: center;
  padding: $space-6 $space-4;
  background: $surface-page;
}

.card {
  @include stack($space-5);
  width: 100%;
  max-width: 560px;
  align-self: flex-start;
  padding: $space-6 $space-5;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
  box-shadow: $shadow-sm;
}

.card-head {
  @include row($space-3);
  flex-wrap: wrap;
  justify-content: space-between;
}

.eyebrow {
  @include eyebrow;
}

h1 {
  font-size: $text-title;
}

.lead {
  @include body-text($text-body, $text-body-md);
}

.notice.error {
  @include row($space-2, flex-start);
  padding: $space-3;
  border: 1px solid rgba($danger, 0.35);
  border-radius: $radius-sm;
  background: $danger-wash;
  color: $danger;
  font-size: $text-caption;
  line-height: $leading-body;

  i {
    margin-top: 2px;
  }
}

.primary {
  @include button-primary;
  width: 100%;
  min-height: 48px;
  border-radius: $radius-md;
}

.footer-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: $space-2;
}

.ghost {
  @include button-ghost;
}

@include from($bp-sm) {
  .pay-page {
    padding: $space-12 $space-6;
  }

  .card {
    padding: $space-8;
  }
}
</style>
