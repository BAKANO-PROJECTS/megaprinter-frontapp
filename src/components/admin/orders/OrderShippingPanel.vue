<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import OrderPanel from '@/components/admin/orders/OrderPanel.vue'
import type { Order } from '@/services/orders'
import { canShipOrder, formatDate } from '@/components/admin/orderHelpers'

// Guía de envío: al guardarla el pedido pasa a «Enviado» y el cliente la recibe por correo.
const props = defineProps<{ order: Order; busy: boolean }>()
const emit = defineEmits<{ save: [data: { carrier: string; trackingNumber: string; file: File | null }] }>()

const shippingForm = ref({ carrier: '', trackingNumber: '' })
const guideFile = ref<File | null>(null)
const guideInput = ref<HTMLInputElement | null>(null)
watch(
  () => props.order._id,
  () => {
    shippingForm.value = { carrier: props.order.shipping?.carrier ?? '', trackingNumber: props.order.shipping?.trackingNumber ?? '' }
    guideFile.value = null
  },
  { immediate: true },
)

const canShip = computed(() => canShipOrder(props.order))
const onGuideFile = (event: Event) => {
  guideFile.value = (event.target as HTMLInputElement).files?.[0] ?? null
}
const submit = () => emit('save', { ...shippingForm.value, file: guideFile.value })
</script>

<template>
  <OrderPanel icon="fa-solid fa-truck-fast" title="Guía de envío">
    <p v-if="order.shipping?.guideUrl || order.shipping?.trackingNumber" class="shipping-current">
      <i class="fa-solid fa-truck-fast" aria-hidden="true"></i>
      <span>
        {{ order.shipping?.carrier || 'Transportista' }}
        <template v-if="order.shipping?.trackingNumber"> · <span class="mono">{{ order.shipping.trackingNumber }}</span></template>
        <template v-if="order.shipping?.shippedAt"> · {{ formatDate(order.shipping.shippedAt) }}</template>
      </span>
      <a v-if="order.shipping?.guideUrl" :href="order.shipping.guideUrl" target="_blank" rel="noopener">Ver guía</a>
    </p>
    <form v-if="canShip" class="shipping-form" @submit.prevent="submit">
      <label class="note">
        <span>Transportista</span>
        <input v-model="shippingForm.carrier" maxlength="80" placeholder="Servientrega, Tramaco, Laar…" />
      </label>
      <label class="note">
        <span>N.º de guía</span>
        <input v-model="shippingForm.trackingNumber" maxlength="80" placeholder="Número de guía" />
      </label>
      <div class="guide-file">
        <input ref="guideInput" type="file" accept="image/*,application/pdf" class="visually-hidden" @change="onGuideFile" />
        <button type="button" class="file-btn" @click="guideInput?.click()">
          <i class="fa-solid fa-paperclip" aria-hidden="true"></i> {{ guideFile ? guideFile.name : 'Adjuntar guía (PDF o foto)' }}
        </button>
      </div>
      <button type="submit" class="approve" :disabled="busy">
        <i :class="busy ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-paper-plane'" aria-hidden="true"></i>
        {{ order.status === 'shipped' ? 'Actualizar guía y avisar' : 'Guardar guía y marcar enviado' }}
      </button>
      <p class="hint">El cliente recibe la guía por correo y la ve en su página de seguimiento.</p>
    </form>
  </OrderPanel>
</template>

<style scoped lang="scss">
.shipping-current {
  @include row($space-2);
  flex-wrap: wrap;
  padding: $space-2 $space-3;
  border-radius: $radius-sm;
  background: $brand-100;
  font-size: $admin-text-md;

  i {
    color: $cyan-dark;
  }

  .mono {
    @include mono-data($text-strong, $admin-text-sm);
  }

  a {
    margin-left: auto;
    color: $cyan-dark;
    font-weight: $weight-semibold;
  }
}

.shipping-form {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;

  .note {
    flex: 1 1 200px;
  }

  .guide-file,
  .approve,
  .hint {
    flex: 1 1 100%;
  }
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

.file-btn {
  @include button-secondary;
  width: 100%;
  justify-content: flex-start;
}

.approve {
  @include button-primary;
}

.hint {
  @include row($space-2, flex-start);
  color: $text-muted;
  font-size: $admin-text-sm;
}
</style>
