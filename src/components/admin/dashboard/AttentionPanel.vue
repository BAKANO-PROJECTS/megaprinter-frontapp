<script setup lang="ts">
// Panel «Por atender»: accesos directos a los pedidos que esperan respuesta.
import { computed } from 'vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

const props = defineProps<{
  whatsappPending: number
  paymentPending: number
  transfersToReview: number
  loading?: boolean
}>()
const emit = defineEmits<{ go: [query: Record<string, string>] }>()

const attention = computed(() => props.whatsappPending + props.paymentPending)

interface AttentionRow {
  query: Record<string, string>
  icon: string
  tint: 'green' | 'amber' | 'magenta'
  title: string
  caption: string
  count: number
  hot: boolean
}

const rows = computed((): AttentionRow[] => [
  {
    query: { status: 'whatsapp' },
    icon: 'fa-brands fa-whatsapp',
    tint: 'green',
    title: 'Solicitudes por WhatsApp',
    caption: 'Escribirles para cerrar la venta',
    count: props.whatsappPending,
    hot: false,
  },
  {
    query: { status: 'pending' },
    icon: 'fa-solid fa-hourglass-half',
    tint: 'amber',
    title: 'Pagos sin confirmar',
    caption: 'Tarjeta o transferencia pendiente',
    count: props.paymentPending,
    hot: false,
  },
  {
    query: { transfer: 'in_review' },
    icon: 'fa-solid fa-magnifying-glass-dollar',
    tint: 'magenta',
    title: 'Comprobantes por revisar',
    caption: 'Aprobar o rechazar la transferencia',
    count: props.transfersToReview,
    hot: true,
  },
])
</script>

<template>
  <section class="attention" :class="{ calm: !loading && !attention && !transfersToReview }">
    <header class="card-head">
      <div>
        <p class="eyebrow"><i class="fa-solid fa-bell" aria-hidden="true"></i> Por atender</p>
        <BaseSkeleton v-if="loading" class="title-skeleton" width="240px" height="20px" />
        <h2 v-else>{{ attention }} {{ attention === 1 ? 'pedido espera' : 'pedidos esperan' }} respuesta</h2>
      </div>
    </header>

    <div class="attention-list">
      <button v-for="row in rows" :key="row.title" type="button" class="attention-row" @click="emit('go', row.query)">
        <span class="row-icon" :class="row.tint"><i :class="row.icon" aria-hidden="true"></i></span>
        <span class="row-copy"><strong>{{ row.title }}</strong><small>{{ row.caption }}</small></span>
        <BaseSkeleton v-if="loading" width="34px" height="24px" radius="999px" />
        <span v-else class="count" :class="{ zero: !row.count, hot: row.hot && row.count }">{{ row.count }}</span>
        <i class="fa-solid fa-chevron-right chevron" aria-hidden="true"></i>
      </button>
    </div>
  </section>
</template>

<style scoped lang="scss">
.attention {
  @include admin-card(0);
  overflow: hidden;
  border-top: 3px solid $yellow;

  &.calm {
    border-top-color: $ok;
  }

  @include from($bp-lg) {
    width: 380px;
    flex: none;
  }
}

.card-head {
  padding: $space-5 $space-5 $space-4;
  border-bottom: 1px solid $border-subtle;

  h2 {
    margin-top: $space-1;
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
    line-height: 1.3;
  }
}

.title-skeleton {
  margin-top: $space-2;
}

.eyebrow {
  @include admin-eyebrow;
}

.attention-list {
  display: flex;
  flex-direction: column;
}

.attention-row {
  @include row($space-3);
  width: 100%;
  padding: $space-4 $space-5;
  border: 0;
  border-bottom: 1px solid $border-subtle;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  @include focus-ring;
  transition: background $duration-base $ease-out;

  &:last-child {
    border-bottom: 0;
  }

  @media (hover: hover) {
    &:hover {
      background: $surface-page;

      .chevron {
        color: $cyan-deep;
        transform: translateX(2px);
      }
    }
  }
}

.row-icon {
  display: flex;
  width: 32px;
  height: 32px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-sm;
  font-size: $admin-text-sm;

  &.green {
    background: rgba($whatsapp, 0.14);
    color: #0d7a3c;
  }

  &.amber {
    background: $yellow-wash;
    color: $yellow-deep;
  }

  &.magenta {
    background: $magenta-wash;
    color: $magenta-deep;
  }
}

.row-copy {
  @include stack(2px);
  min-width: 0;
  flex: 1;

  strong {
    color: $text-strong;
    font-size: $admin-text-md;
    font-weight: $weight-semibold;
  }

  small {
    color: $text-muted;
    font-size: $admin-text-xs;
  }
}

.count {
  min-width: 34px;
  padding: 3px 10px;
  border-radius: $radius-pill;
  background: $key-900;
  color: $text-on-dark;
  font-family: $font-mono;
  font-size: $admin-text-sm;
  font-weight: $weight-medium;
  text-align: center;

  &.zero {
    background: $surface-sunken;
    color: $text-muted;
  }

  &.hot {
    background: $magenta;
    color: $paper-white;
  }
}

.chevron {
  color: $key-200;
  font-size: $admin-text-xs;
  transition: transform $duration-base $ease-out, color $duration-base $ease-out;
}
</style>
