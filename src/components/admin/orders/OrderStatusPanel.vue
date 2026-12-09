<script setup lang="ts">
import { computed } from 'vue'
import OrderPanel from '@/components/admin/orders/OrderPanel.vue'
import OrderTimeline from '@/components/admin/orders/OrderTimeline.vue'
import { orderStatusMeta, type Order, type OrderStatus } from '@/services/orders'
import { canReviewTransfer, formatDate, initialStatus, orderPath } from '@/components/admin/orderHelpers'

const props = defineProps<{ order: Order; busy: boolean }>()
const emit = defineEmits<{ changeStatus: [status: OrderStatus] }>()

const path = computed(() => orderPath(props.order))
const currentIndex = computed(() => path.value.indexOf(props.order.status))
const isCancelled = computed(() => props.order.status === 'cancelled')
const history = computed(() => [...(props.order.statusHistory ?? [])].reverse())

const ADVANCE_LABEL: Partial<Record<OrderStatus, string>> = {
  paid: 'Marcar como pagado',
  processing: 'Pasar a preparación',
  shipped: 'Marcar enviado',
  delivered: 'Marcar entregado',
}

const nextStatus = computed<OrderStatus | null>(() => {
  // Con comprobante por revisar, el pago se marca con «Aprobar pago» (queda registro de quién lo aprobó).
  if (isCancelled.value || canReviewTransfer(props.order)) return null
  return path.value[currentIndex.value + 1] ?? null
})

const reopenStatus = computed<OrderStatus | null>(() => (isCancelled.value ? initialStatus(props.order) : null))

const request = (status: OrderStatus | null) => {
  if (status) emit('changeStatus', status)
}
</script>

<template>
  <OrderPanel icon="fa-solid fa-route" title="Estado del pedido">
    <OrderTimeline :path="path" :current-index="currentIndex" :cancelled="isCancelled" />

    <p v-if="isCancelled" class="cancel-note">
      <i class="fa-solid fa-ban" aria-hidden="true"></i>
      Este pedido está cancelado. Puedes reabrirlo para retomar el flujo.
    </p>

    <ul v-if="history.length" class="history" aria-label="Historial de estados">
      <li v-for="(entry, index) in history" :key="index">
        <i :class="orderStatusMeta(entry.status).icon" aria-hidden="true"></i>
        <span><strong>{{ orderStatusMeta(entry.status).label }}</strong> · {{ formatDate(entry.at) }}<template v-if="entry.by"> · {{ entry.by }}</template></span>
      </li>
    </ul>

    <p class="hint">Cada cambio de estado le llega al cliente por correo.</p>

    <ul v-if="order.emailLog?.length" class="emails" aria-label="Correos enviados">
      <li v-for="(email, index) in order.emailLog" :key="index" :class="{ failed: !email.ok }">
        <i :class="email.ok ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'" aria-hidden="true"></i>
        <span>
          {{ email.kind }} · {{ email.to }} · {{ formatDate(email.at) }}
          <template v-if="!email.ok"> · <strong>no se envió</strong> ({{ email.error }})</template>
        </span>
      </li>
    </ul>

    <div class="status-actions">
      <button v-if="nextStatus" type="button" class="advance" :disabled="busy" @click="request(nextStatus)">
        <i :class="busy ? 'fa-solid fa-spinner fa-spin' : orderStatusMeta(nextStatus).icon" aria-hidden="true"></i>
        {{ ADVANCE_LABEL[nextStatus] ?? orderStatusMeta(nextStatus).label }}
      </button>
      <button v-if="reopenStatus" type="button" class="advance" :disabled="busy" @click="request(reopenStatus)">
        <i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Reabrir pedido
      </button>
      <button v-if="!isCancelled" type="button" class="cancel" :disabled="busy" @click="request('cancelled')">
        <i class="fa-solid fa-ban" aria-hidden="true"></i> Cancelar pedido
      </button>
    </div>
  </OrderPanel>
</template>

<style scoped lang="scss">
.cancel-note {
  @include admin-notice;
  @include row($space-2);
  background: $danger-100;
  color: $danger-500;
}

.history {
  @include stack($space-2);
  padding: $space-3;
  border-radius: $radius-md;
  background: $surface-sunken;
  color: $text-body;
  font-size: $admin-text-sm;

  li {
    @include row($space-2, flex-start);
  }

  i {
    width: 16px;
    margin-top: 3px;
    flex: none;
    color: $text-muted;
    font-size: $admin-text-xs;
    text-align: center;
  }

  strong {
    color: $text-strong;
  }
}

.hint {
  @include row($space-2, flex-start);
  color: $text-muted;
  font-size: $admin-text-sm;
}

.emails {
  @include stack(4px);
  font-size: $admin-text-sm;

  li {
    @include row($space-2, flex-start);
    color: $text-body;

    i {
      margin-top: 2px;
      color: $success-500;
    }

    &.failed {
      color: $danger-500;

      i {
        color: $danger-500;
      }
    }
  }
}

.status-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.advance {
  @include button-primary;
}

.cancel {
  @include button-secondary;
  color: $danger-500;

  &:hover:not(:disabled) {
    border-color: $danger-500;
    color: $danger-500;
  }
}
</style>
