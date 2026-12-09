<script setup lang="ts">
import { onMounted } from 'vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import OrderCard from '@/components/admin/OrderCard.vue'
import OrderDetailModal from '@/components/admin/OrderDetailModal.vue'
import OrderCardSkeleton from '@/components/admin/orders/OrderCardSkeleton.vue'
import OrdersKpis from '@/components/admin/orders/OrdersKpis.vue'
import OrdersStatusStrip from '@/components/admin/orders/OrdersStatusStrip.vue'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useOrdersAdmin } from '@/composables/orders/useOrdersAdmin'
import { SOURCE_OPTIONS, useOrderFilters } from '@/composables/orders/useOrderFilters'

useAdminEntrance()

const { orders, loading, firstLoad, error, notice, busyId, selected, load, changeStatus, applyReview, saveShipping } =
  useOrdersAdmin()
const {
  search,
  statusFilter,
  sourceFilter,
  reviewOnly,
  reviewCount,
  toPrepareCount,
  openCount,
  monthSales,
  countByStatus,
  filtered,
  hasFilters,
  toggleStatus,
  clearFilters,
  readQuery,
} = useOrderFilters(orders)

onMounted(() => {
  readQuery()
  load()
})
</script>

<template>
  <div class="orders-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-receipt" aria-hidden="true"></i> Gestión comercial</p>
        <h1>Pedidos y <em>clientes</em></h1>
        <p>Revisa cada pedido, cambia su estado y escribe al cliente desde aquí.</p>
      </div>
      <button class="refresh" type="button" :disabled="loading" @click="load">
        <i :class="loading ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-rotate'" aria-hidden="true"></i>
        Actualizar
      </button>
    </header>

    <p v-if="error && orders.length" class="notice error" role="alert">
      <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{{ error }}
    </p>
    <Transition name="fade">
      <p v-if="notice" class="notice ok" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>{{ notice }}
      </p>
    </Transition>

    <OrdersKpis
      data-admin-reveal
      :loading="firstLoad"
      :review-count="reviewCount"
      :to-prepare-count="toPrepareCount"
      :open-count="openCount"
      :month-sales="monthSales"
      :review-only="reviewOnly"
      :paid-active="statusFilter === 'paid'"
      @toggle-review="reviewOnly = !reviewOnly"
      @toggle-paid="toggleStatus('paid')"
    />

    <OrdersStatusStrip
      data-admin-reveal
      :active="statusFilter"
      :total="orders.length"
      :counts="countByStatus"
      @select="toggleStatus"
    />

    <section class="board" data-admin-reveal>
      <div class="toolbar">
        <label class="search">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <span class="visually-hidden">Buscar pedido</span>
          <input v-model="search" type="search" placeholder="Cliente, correo, teléfono, producto o N.º de pedido" />
        </label>
        <div class="filter">
          <AppSelect v-model="sourceFilter" :options="SOURCE_OPTIONS" size="sm" aria-label="Filtrar por origen" />
        </div>
        <span class="count">{{ filtered.length }} de {{ orders.length }} pedidos</span>
      </div>

      <div v-if="firstLoad" class="order-list" role="status" aria-live="polite">
        <span class="visually-hidden">Obteniendo los pedidos</span>
        <OrderCardSkeleton v-for="n in 4" :key="n" />
      </div>

      <div v-else-if="error && !orders.length" class="state">
        <StatePanel kind="error" title="No pudimos cargar los pedidos" :message="error" @retry="load" />
      </div>

      <div v-else-if="filtered.length" class="order-list">
        <OrderCard
          v-for="order in filtered"
          :key="order._id"
          :order="order"
          :busy="busyId === order._id"
          @open="selected = $event"
          @change-status="changeStatus"
        />
      </div>

      <div v-else-if="hasFilters" class="state">
        <StatePanel
          title="No hay resultados"
          message="Prueba con otro filtro o espera nuevas solicitudes."
          icon="fa-solid fa-filter-circle-xmark"
          action-label="Limpiar filtros"
          @retry="clearFilters"
        />
      </div>

      <div v-else class="state">
        <StatePanel
          title="Todavía no hay pedidos"
          message="Cuando un cliente compre en la tienda o por WhatsApp, su pedido aparecerá aquí."
          icon="fa-solid fa-receipt"
        />
      </div>
    </section>

    <OrderDetailModal
      :order="selected"
      :busy="!!selected && busyId === selected._id"
      @close="selected = null"
      @change-status="changeStatus"
      @review-transfer="applyReview"
      @save-shipping="saveShipping"
    />
  </div>
</template>

<style scoped lang="scss">
.orders-page {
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

.board {
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
  box-shadow: $shadow-xs;
}

.toolbar {
  @include admin-toolbar;
  gap: $space-3;
  padding: $space-4;
  border-bottom: 1px solid $border-subtle;
  background: $surface-card;
}

.search {
  @include admin-search;
  flex: 1 1 100%;
}

.filter {
  flex: 1 1 200px;
}

.count {
  color: $text-muted;
  font-size: $admin-text-sm;
  margin-left: auto;
  white-space: nowrap;
}

.order-list {
  display: flex;
  flex-direction: column;
}

.state {
  padding: $space-4;
}

@include from($bp-md) {
  .toolbar {
    padding: $space-4 $space-5;
  }

  .search {
    flex: 1 1 320px;
  }

  .filter {
    flex: 0 1 230px;
  }
}
</style>
