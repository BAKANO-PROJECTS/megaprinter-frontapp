<script setup lang="ts">
import BrandMark from '@/components/BrandMark.vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import TrackOrderSearch from '@/components/orders/TrackOrderSearch.vue'
import TrackOrderDetail from '@/components/orders/TrackOrderDetail.vue'
import TrackOrderSkeleton from '@/components/orders/TrackOrderSkeleton.vue'
import { useTrackOrder } from '@/composables/orders/useTrackOrder'

/**
 * Seguimiento del pedido. El cliente busca con su código (MP-00012) o su
 * correo; desde el correo llega directo con /pedido/:token. No se muestran
 * correo, teléfono ni dirección.
 */

const { query, searching, error, openError, results, order, opening, routeToken, search, retry, backToSearch } = useTrackOrder()
</script>

<template>
  <main class="track-page">
    <section class="card">
      <header class="card-head">
        <router-link to="/" aria-label="Inicio"><BrandMark size="sm" /></router-link>
        <p class="eyebrow">Seguimiento de pedido</p>
      </header>

      <TrackOrderSkeleton v-if="opening" />

      <StatePanel
        v-else-if="openError && routeToken && !order"
        kind="error"
        title="No pudimos abrir tu pedido"
        :message="openError"
        @retry="retry"
      >
        <button type="button" class="ghost" @click="backToSearch">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Buscar por código o correo
        </button>
      </StatePanel>

      <TrackOrderDetail v-else-if="order" :order="order" @back="backToSearch" />

      <TrackOrderSearch v-else v-model="query" :searching="searching" :error="error" :results="results" @submit="search" />
    </section>
  </main>
</template>

<style scoped lang="scss">
.track-page {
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

.ghost {
  @include button-ghost;
}

@include from($bp-sm) {
  .track-page {
    padding: $space-12 $space-6;
  }

  .card {
    padding: $space-8;
  }
}
</style>
