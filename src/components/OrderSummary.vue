<script setup lang="ts">
import { ref } from 'vue'
import { useCartStore } from '@/stores/cart'
import { brand } from '@/config/brand'
import { CARD_SURCHARGE_LABEL, cardTotal } from '@/config/payments'
import type { CustomerDetails } from '@/components/PaymentCustomerForm.vue'

/**
 * Columna de resumen del checkout. En móvil arranca plegada (solo total) y se
 * abre al tocar; en escritorio siempre está desplegada. Cuando ya hay datos del
 * cliente los recapitula con un enlace para volver a editarlos.
 */
defineProps<{ customer?: CustomerDetails | null }>()
const emit = defineEmits<{ edit: [] }>()

const cartStore = useCartStore()
// Con varios equipos se abre de entrada: plegado solo mostraba el total y el
// cliente no veía qué productos lo formaban.
const expanded = ref(cartStore.items.length > 1)
</script>

<template>
  <aside class="summary" :class="{ expanded }">
    <button
      class="summary-toggle"
      type="button"
      :aria-expanded="expanded"
      aria-controls="summary-body"
      @click="expanded = !expanded"
    >
      <span class="toggle-copy">
        <span class="eyebrow">Resumen</span>
        <strong>{{ cartStore.totalItems }} artículo{{ cartStore.totalItems === 1 ? '' : 's' }}</strong>
      </span>
      <span class="toggle-total">${{ cartStore.totalAmount.toFixed(2) }}</span>
      <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
    </button>

    <div id="summary-body" class="summary-body">
      <ul class="items">
        <li v-for="item in cartStore.items" :key="item.id">
          <span class="thumb" aria-hidden="true">
            <img v-if="item.image" :src="item.image" alt="" loading="lazy" />
            <i v-else class="fa-solid fa-cube"></i>
          </span>
          <span class="item-copy">
            <strong>{{ item.name }}</strong>
            <small>{{ item.quantity }} × ${{ item.price.toFixed(2) }}</small>
          </span>
          <span class="item-total">${{ (item.price * item.quantity).toFixed(2) }}</span>
        </li>
      </ul>

      <dl class="totals">
        <div>
          <dt>Subtotal</dt>
          <dd>${{ cartStore.totalAmount.toFixed(2) }}</dd>
        </div>
        <div>
          <dt>Entrega</dt>
          <dd class="muted">Se coordina contigo</dd>
        </div>
        <div class="grand">
          <dt>Total en efectivo o transferencia</dt>
          <dd>${{ cartStore.totalAmount.toFixed(2) }}</dd>
        </div>
        <div class="card-total">
          <dt><i class="fa-regular fa-credit-card" aria-hidden="true"></i> Con tarjeta (+{{ CARD_SURCHARGE_LABEL }})</dt>
          <dd>${{ cardTotal(cartStore.totalAmount).toFixed(2) }}</dd>
        </div>
      </dl>

      <section v-if="customer" class="customer" aria-label="Datos del cliente">
        <header>
          <span class="eyebrow">Tus datos</span>
          <button type="button" @click="emit('edit')">
            <i class="fa-solid fa-pen" aria-hidden="true"></i> Editar
          </button>
        </header>
        <p><i class="fa-solid fa-user" aria-hidden="true"></i>{{ customer.name }}</p>
        <p><i class="fa-solid fa-envelope" aria-hidden="true"></i>{{ customer.email }}</p>
        <p><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>{{ customer.phone }}</p>
        <p><i class="fa-solid fa-location-dot" aria-hidden="true"></i>{{ customer.address }}</p>
      </section>

      <ul class="trust">
        <li><i class="fa-solid fa-shield-halved" aria-hidden="true"></i>Pago protegido por Payphone</li>
        <li><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>Atención directa por WhatsApp</li>
        <li><i class="fa-solid fa-store" aria-hidden="true"></i>Dos tiendas en {{ brand.city.split(',')[0] }}</li>
      </ul>
    </div>
  </aside>
</template>

<style scoped lang="scss" src="./OrderSummary.scss"></style>
