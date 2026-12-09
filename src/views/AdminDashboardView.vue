<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import StatePanel from '@/components/ui/StatePanel.vue'
import ActivityPanel from '@/components/admin/dashboard/ActivityPanel.vue'
import AttentionPanel from '@/components/admin/dashboard/AttentionPanel.vue'
import MetricCard from '@/components/admin/dashboard/MetricCard.vue'
import { formatMoney } from '@/components/admin/orderHelpers'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useDashboardOrders } from '@/composables/admin/useDashboardOrders'

useAdminEntrance()
const router = useRouter()

const { orders, loading, loaded, error, whatsappPending, paymentPending, inProgress, revenue, recent, transfersToReview, load } =
  useDashboardOrders()

// Skeletons solo en la primera carga; al actualizar con datos visibles, solo gira el botón.
const firstLoad = computed(() => loading.value && !loaded.value)

const goToOrders = (query: Record<string, string> = {}) => router.push({ name: 'AdminOrders', query })

onMounted(load)
</script>

<template>
  <div class="dashboard">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-wave-square" aria-hidden="true"></i> Centro de control</p>
        <h1>Resumen</h1>
        <p>Una lectura rápida de las solicitudes y pedidos que llegaron a Megaprinter.</p>
      </div>
      <button class="refresh" type="button" :disabled="loading" :aria-busy="loading" @click="load">
        <i :class="loading ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-rotate'" aria-hidden="true"></i>
        Actualizar
      </button>
    </header>

    <StatePanel v-if="error && !loaded" kind="error" title="No pudimos cargar el resumen" :message="error" @retry="load" />

    <template v-else>
      <p v-if="error" class="notice error" role="alert">
        <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{{ error }}
      </p>

      <section class="metrics" data-admin-reveal aria-label="Indicadores">
        <MetricCard icon="fa-solid fa-inbox" tint="blue" label="Total de pedidos" :value="orders.length" caption="Últimos registros" :loading="firstLoad" />
        <MetricCard icon="fa-brands fa-whatsapp" tint="green" label="Por contactar" :value="whatsappPending" caption="Solicitudes por WhatsApp" :loading="firstLoad" />
        <MetricCard icon="fa-solid fa-box-open" tint="brand" label="En curso" :value="inProgress" caption="Pagados o en preparación" :loading="firstLoad" />
        <MetricCard icon="fa-solid fa-sack-dollar" tint="amber" label="Ingresos" :value="formatMoney(revenue)" caption="Pedidos pagados" :loading="firstLoad" />
      </section>

      <div class="panels">
        <AttentionPanel
          :whatsapp-pending="whatsappPending"
          :payment-pending="paymentPending"
          :transfers-to-review="transfersToReview"
          :loading="firstLoad"
          data-admin-reveal
          @go="goToOrders"
        />
        <ActivityPanel :orders="recent" :loading="firstLoad" data-admin-reveal />
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.dashboard {
  @include admin-page;
}

.page-header {
  @include admin-header;
  margin-bottom: 0;
}

.eyebrow {
  @include admin-eyebrow;
}

.refresh {
  @include admin-refresh-button;
}

.notice {
  @include admin-notice;
}

.metrics {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.panels {
  @include stack($space-5);
}

@include from($bp-lg) {
  .panels {
    flex-direction: row;
    align-items: flex-start;
  }
}
</style>
