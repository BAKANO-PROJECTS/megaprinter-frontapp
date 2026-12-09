<script setup lang="ts">
import { computed } from 'vue'
import AppModal from '@/components/ui/AppModal.vue'
import OrderDetailHero from '@/components/admin/orders/OrderDetailHero.vue'
import OrderCustomerPanel from '@/components/admin/orders/OrderCustomerPanel.vue'
import OrderItemsPanel from '@/components/admin/orders/OrderItemsPanel.vue'
import OrderTransferPanel from '@/components/admin/orders/OrderTransferPanel.vue'
import OrderShippingPanel from '@/components/admin/orders/OrderShippingPanel.vue'
import OrderStatusPanel from '@/components/admin/orders/OrderStatusPanel.vue'
import OrderDetailSkeleton from '@/components/admin/orders/OrderDetailSkeleton.vue'
import type { Order, OrderStatus } from '@/services/orders'
import { canShipOrder } from '@/components/admin/orderHelpers'

// `loading` abre el modal con el skeleton del detalle mientras el pedido llega.
const props = withDefaults(defineProps<{ order: Order | null; busy: boolean; loading?: boolean }>(), { loading: false })
const emit = defineEmits<{
  close: []
  changeStatus: [order: Order, status: OrderStatus]
  reviewTransfer: [order: Order, decision: 'approve' | 'reject', note: string]
  saveShipping: [order: Order, data: { carrier: string; trackingNumber: string; file: File | null }]
}>()

const showShipping = computed(
  () => !!props.order && (canShipOrder(props.order) || !!props.order.shipping?.trackingNumber || !!props.order.shipping?.guideUrl),
)
</script>

<template>
  <AppModal
    :open="!!order || loading"
    size="lg"
    eyebrow="Detalle del pedido"
    :title="order?.customerName ?? ''"
    @close="emit('close')"
  >
    <div v-if="order" class="detail">
      <OrderDetailHero :order="order" />
      <OrderCustomerPanel :order="order" />
      <OrderItemsPanel :order="order" />
      <OrderTransferPanel
        v-if="order.source === 'transfer'"
        :order="order"
        :busy="busy"
        @review="(decision, note) => emit('reviewTransfer', order!, decision, note)"
      />
      <OrderShippingPanel v-if="showShipping" :order="order" :busy="busy" @save="(data) => emit('saveShipping', order!, data)" />
      <OrderStatusPanel :order="order" :busy="busy" @change-status="(status) => emit('changeStatus', order!, status)" />
    </div>
    <OrderDetailSkeleton v-else-if="loading" />

    <template #footer>
      <button type="button" class="close" @click="emit('close')">Cerrar</button>
    </template>
  </AppModal>
</template>

<style scoped lang="scss">
.detail {
  @include stack($space-4);
}

.close {
  @include button-secondary;
}
</style>
