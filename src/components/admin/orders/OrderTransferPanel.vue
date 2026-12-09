<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import OrderPanel from '@/components/admin/orders/OrderPanel.vue'
import OrderReceipt from '@/components/admin/orders/OrderReceipt.vue'
import type { Order } from '@/services/orders'
import { canReviewTransfer, formatDate, orderCode, TRANSFER_STATUS } from '@/components/admin/orderHelpers'

const props = defineProps<{ order: Order; busy: boolean }>()
const emit = defineEmits<{ review: [decision: 'approve' | 'reject', note: string] }>()

const transfer = computed(() => props.order.transfer ?? {})
const transferMeta = computed(() => (transfer.value.status ? TRANSFER_STATUS[transfer.value.status] : null))
const receipts = computed(() => [...(transfer.value.receipts ?? [])].reverse())
const canReview = computed(() => canReviewTransfer(props.order))

const rejectNote = ref('')
watch(
  () => props.order._id,
  () => (rejectNote.value = ''),
)

const review = (decision: 'approve' | 'reject') => emit('review', decision, rejectNote.value.trim())
</script>

<template>
  <OrderPanel icon="fa-solid fa-building-columns" title="Transferencia" :attention="canReview">
    <template #aside>
      <span v-if="transferMeta" class="transfer-status" :class="transferMeta.tone">
        <i :class="transferMeta.icon" aria-hidden="true"></i>{{ transferMeta.label }}
      </span>
    </template>

    <p v-if="transfer.account?.accountNumber" class="transfer-account">
      <img v-if="transfer.account.logoUrl" :src="transfer.account.logoUrl" alt="" />
      <span>
        Eligió <strong>{{ transfer.account.bank }}</strong> · Cta. {{ transfer.account.accountType }}
        <span class="mono">{{ transfer.account.accountNumber }}</span>
      </span>
    </p>
    <p v-else class="muted-line">
      <i class="fa-solid fa-building-columns" aria-hidden="true"></i> Todavía no elige a qué banco transferir.
    </p>

    <p v-if="!receipts.length" class="muted-line">
      <i class="fa-solid fa-hourglass-half" aria-hidden="true"></i>
      El cliente aún no envía el comprobante. Llega solo por WhatsApp o desde su enlace de pago.
    </p>

    <OrderReceipt
      v-for="(receipt, index) in receipts"
      :key="receipt.url"
      :receipt="receipt"
      :latest="index === 0"
      :alt="`Comprobante ${index + 1} del pedido ${orderCode(order)}`"
    />

    <p v-if="receipts.length" class="muted-line">
      La lectura automática solo orienta. Confirma en la banca en línea que el dinero llegó antes de aprobar.
    </p>

    <p v-if="transfer.reviewedAt" class="muted-line">
      {{ transfer.status === 'approved' ? 'Aprobada' : 'Rechazada' }} por {{ transfer.reviewedBy || 'el equipo' }} ·
      {{ formatDate(transfer.reviewedAt) }}<span v-if="transfer.note"> · «{{ transfer.note }}»</span>
    </p>

    <div v-if="canReview" class="review-box">
      <label class="note">
        <span>Motivo si rechazas (lo verá el cliente)</span>
        <input v-model="rejectNote" type="text" maxlength="300" placeholder="Ej.: el monto no coincide, falta $20" />
      </label>
      <div class="review-actions">
        <button type="button" class="approve" :disabled="busy" @click="review('approve')">
          <i :class="busy ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-circle-check'" aria-hidden="true"></i>
          Aprobar pago
        </button>
        <button type="button" class="reject" :disabled="busy || !rejectNote.trim()" @click="review('reject')">
          <i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Rechazar
        </button>
      </div>
    </div>
  </OrderPanel>
</template>

<style scoped lang="scss">
.transfer-status {
  @include admin-badge;

  &.review {
    background: $warning-100;
    color: $warning-500;
  }

  &.approved {
    background: $success-100;
    color: $success-500;
  }

  &.rejected {
    background: $danger-100;
    color: $danger-500;
  }
}

.transfer-account {
  @include row($space-2);
  padding: $space-2 $space-3;
  border-radius: $radius-sm;
  background: $surface-sunken;
  font-size: $admin-text-md;

  img {
    width: 22px;
    height: 22px;
    object-fit: contain;
  }

  .mono {
    @include mono-data($text-strong, $admin-text-sm);
  }
}

.muted-line {
  @include row($space-2, flex-start);
  color: $text-muted;
  font-size: $admin-text-sm;
}

.review-box {
  @include stack($space-3);
}

.note {
  @include stack($space-1);

  > span {
    @include admin-label;
  }

  input {
    @include input-base;
  }
}

.review-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.approve {
  @include button-primary;
}

.reject {
  @include button-secondary;
  color: $danger-500;

  &:hover:not(:disabled) {
    border-color: $danger-500;
  }
}
</style>
