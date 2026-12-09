<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import OrderStatusBadge from '@/components/admin/OrderStatusBadge.vue'
import { ORDER_STATUSES, type Order, type OrderStatus } from '@/services/orders'
import {
  chatLink,
  formatDate,
  formatMoney,
  fromBot,
  orderCode,
  phoneLink,
  sourceIcon,
  sourceLabel,
  TRANSFER_STATUS,
} from '@/components/admin/orderHelpers'

const props = defineProps<{ order: Order; busy: boolean }>()
const emit = defineEmits<{ open: [order: Order]; changeStatus: [order: Order, status: OrderStatus] }>()

// Copia local del estado: si el usuario cancela la confirmación, el select
// vuelve al valor real sin esperar a que el padre lo reasigne.
const selected = ref<OrderStatus>(props.order.status)
watch(
  () => props.order.status,
  (status) => (selected.value = status),
)

const statusOptions = computed(() =>
  ORDER_STATUSES.map((meta) => ({ value: meta.value, label: meta.label, icon: meta.icon })),
)

const transferMeta = computed(() =>
  props.order.source === 'transfer' && props.order.transfer?.status ? TRANSFER_STATUS[props.order.transfer.status] : null,
)

// "hace 2 h" se lee más rápido que la fecha completa; la fecha queda en el title.
const ago = computed(() => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(props.order.createdAt).getTime()) / 60000))
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `hace ${hours} h`
  const days = Math.round(hours / 24)
  return days < 30 ? `hace ${days} d` : new Date(props.order.createdAt).toLocaleDateString('es-EC')
})

const onStatusChange = (value: string | number | null) => {
  const status = value as OrderStatus
  if (status === props.order.status) return
  emit('changeStatus', props.order, status)
  selected.value = props.order.status
}
</script>

<template>
  <article class="order-card" :class="{ attention: order.transfer?.status === 'in_review' && order.source === 'transfer' }">
    <div class="source" :class="order.source" :title="sourceLabel(order.source)">
      <i :class="sourceIcon(order.source)" aria-hidden="true"></i>
    </div>

    <div class="body">
      <div class="top">
        <div class="identity">
          <h2>{{ order.customerName }}</h2>
          <span class="meta">
            <span class="code">{{ orderCode(order) }}</span>
            <span>{{ sourceLabel(order.source) }}</span>
            <time :datetime="order.createdAt" :title="formatDate(order.createdAt)">{{ ago }}</time>
          </span>
        </div>
        <div class="badges">
          <span v-if="fromBot(order)" class="bot-tag"><i class="fa-solid fa-robot" aria-hidden="true"></i> Bot</span>
          <OrderStatusBadge :status="order.status" />
        </div>
      </div>

      <button
        v-if="transferMeta"
        type="button"
        class="transfer-chip"
        :class="transferMeta.tone"
        @click="emit('open', order)"
      >
        <i :class="transferMeta.icon" aria-hidden="true"></i>
        {{ transferMeta.label }}
        <span v-if="order.transfer?.status === 'in_review'" class="chip-cta">Revisar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
      </button>

      <ul class="products" aria-label="Productos">
        <li v-for="item in order.items" :key="item.name"><strong>{{ item.quantity }}×</strong> {{ item.name }}</li>
      </ul>

      <div class="contact">
        <a :href="`mailto:${order.customerEmail}`">
          <i class="fa-solid fa-envelope" aria-hidden="true"></i><span>{{ order.customerEmail }}</span>
        </a>
        <a :href="phoneLink(order.customerPhone)">
          <i class="fa-solid fa-phone" aria-hidden="true"></i><span>{{ order.customerPhone }}</span>
        </a>
        <span>
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i><span>{{ order.address || 'Sin dirección' }}</span>
        </span>
      </div>
    </div>

    <aside class="side">
      <strong class="total">{{ formatMoney(order.totalAmount) }}</strong>

      <div class="status-control">
        <AppSelect
          v-model="selected"
          :options="statusOptions"
          :disabled="busy"
          size="sm"
          aria-label="Cambiar estado del pedido"
          @change="onStatusChange"
        />
      </div>

      <div class="actions">
        <button type="button" class="detail" @click="emit('open', order)">
          <i class="fa-solid fa-eye" aria-hidden="true"></i> Ver detalle
        </button>
        <a :href="chatLink(order)" target="_blank" rel="noopener" class="chat" aria-label="Abrir chat de WhatsApp">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Chat
        </a>
      </div>
    </aside>
  </article>
</template>

<style scoped lang="scss" src="./orders/OrderCard.scss"></style>
