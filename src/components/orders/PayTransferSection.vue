<script setup lang="ts">
import { ref } from 'vue'
import PayBankDetails from '@/components/orders/PayBankDetails.vue'
import { useTransferPayment } from '@/composables/orders/useTransferPayment'
import type { PaymentOrder } from '@/services/orders'

// Pago por transferencia: elegir banco, ver la cuenta y subir el comprobante.
// El pedido se actualiza con lo que devuelve el API (v-model:order).
const props = defineProps<{ token: string }>()
const order = defineModel<PaymentOrder>('order', { required: true })

const fileInput = ref<HTMLInputElement | null>(null)
const { uploading, uploadError, copied, choosingBank, transferStatus, canUpload, chooseBank, copy, onFile } =
  useTransferPayment(order, props.token)
</script>

<template>
  <section v-if="!order.bank && order.banks.length" class="bank-choice" aria-label="Elige tu banco">
    <p class="section-title"><i class="fa-solid fa-building-columns" aria-hidden="true"></i> ¿A qué banco prefieres transferir?</p>
    <div class="bank-options">
      <button
        v-for="account in order.banks"
        :key="account.id"
        type="button"
        class="bank-option"
        :disabled="Boolean(choosingBank)"
        @click="chooseBank(account.id)"
      >
        <span class="bank-logo">
          <img v-if="account.logoUrl" :src="account.logoUrl" alt="" loading="lazy" />
          <i v-else class="fa-solid fa-building-columns" aria-hidden="true"></i>
        </span>
        <span>{{ account.bank }}</span>
        <i :class="choosingBank === account.id ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-chevron-right'" aria-hidden="true"></i>
      </button>
    </div>
  </section>

  <PayBankDetails v-if="order.bank" :bank="order.bank" :total="order.totalAmount" :copied="copied" @copy="copy" />

  <p v-if="transferStatus === 'in_review'" class="notice review" role="status">
    <i class="fa-solid fa-magnifying-glass-dollar" aria-hidden="true"></i>
    Recibimos tu comprobante y lo estamos revisando. Te confirmamos apenas se valide el pago.
  </p>
  <p v-else-if="transferStatus === 'rejected'" class="notice error" role="alert">
    <i class="fa-solid fa-circle-xmark" aria-hidden="true"></i>
    No pudimos validar tu comprobante{{ order.transfer?.note ? `: ${order.transfer.note}` : '' }}. Sube uno nuevo.
  </p>

  <div v-if="canUpload" class="upload">
    <input
      ref="fileInput"
      class="visually-hidden"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
      @change="onFile"
    />
    <button type="button" class="primary" :disabled="uploading" @click="fileInput?.click()">
      <i :class="uploading ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-upload'" aria-hidden="true"></i>
      {{ uploading ? 'Subiendo comprobante…' : transferStatus === 'in_review' ? 'Subir otro comprobante' : 'Subir comprobante' }}
    </button>
    <p class="helper">Foto, captura o PDF del comprobante. También puedes enviarlo por WhatsApp.</p>
  </div>
  <p v-if="uploadError" class="notice error" role="alert">
    <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{{ uploadError }}
  </p>
</template>

<style scoped lang="scss">
.bank-choice {
  @include stack($space-3);
}

.bank-options {
  @include stack($space-2);
}

.bank-option {
  @include row($space-3);
  width: 100%;
  min-height: 44px;
  padding: $space-3 $space-4;
  border: 1px solid $border-strong;
  border-radius: $radius-md;
  background: $surface-card;
  color: $text-strong;
  font-size: $text-body-sm;
  font-weight: $weight-semibold;
  text-align: left;
  cursor: pointer;
  @include focus-ring;

  > span:nth-child(2) {
    flex: 1;
  }

  > i {
    color: $text-muted;
  }

  &:hover:not(:disabled) {
    border-color: $cyan;
    background: $brand-100;
  }
}

.bank-logo {
  display: flex;
  width: 36px;
  height: 36px;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-sm;
  background: $paper-white;
  color: $text-muted;

  img {
    width: 26px;
    height: 26px;
    object-fit: contain;
  }
}

.section-title {
  @include row($space-2);
  font-weight: $weight-semibold;
}

.upload {
  @include stack($space-2);
}

.helper {
  color: $text-muted;
  font-size: $text-caption;
  text-align: center;
}

.notice {
  @include row($space-2, flex-start);
  padding: $space-3;
  border-radius: $radius-sm;
  font-size: $text-caption;
  line-height: $leading-body;

  i {
    margin-top: 2px;
  }

  &.error {
    border: 1px solid rgba($danger, 0.35);
    background: $danger-wash;
    color: $danger;
  }

  &.review {
    border: 1px solid $warning-500;
    background: $warning-100;
    color: $text-strong;
  }
}

.primary {
  @include button-primary;
  width: 100%;
  min-height: 48px;
  border-radius: $radius-md;
}
</style>
