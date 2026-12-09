<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import TicketColumn from '@/components/admin/tickets/TicketColumn.vue'
import TicketDetailModal from '@/components/admin/tickets/TicketDetailModal.vue'
import { CLOSED_STATUSES, newestFirst } from '@/components/admin/tickets/ticketFormat'
import { TICKET_STATUSES, listAssignees, type ServiceTicket, type TicketAssignee } from '@/services/tickets'
import { useAuthStore } from '@/stores/auth'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useTicketsBoard } from '@/composables/useTicketsBoard'
import { useTicketFilters } from '@/composables/useTicketFilters'
import TicketFilters from '@/components/admin/tickets/TicketFilters.vue'
import TicketBoardSkeleton from '@/components/admin/tickets/TicketBoardSkeleton.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import StatePanel from '@/components/ui/StatePanel.vue'

/**
 * Tickets de servicio técnico y suministros que crea Mila por WhatsApp, en un
 * tablero por estado. El técnico ve el mismo tablero: mueve tarjetas, deja
 * notas y toma o suelta tickets; precio final y asignar a otro son del admin.
 */
useAdminEntrance()
const route = useRoute()
const auth = useAuthStore()
const { tickets, loading, error, notice, draggingId, dropTarget, justMoved, flash, replace, load, startDrag, endDrag, dropOn } = useTicketsBoard()

const showClosed = ref(false)
const selectedId = ref<string | null>(null)
const assignees = ref<TicketAssignee[]>([])

const selected = computed(() => tickets.value.find((ticket) => ticket._id === selectedId.value) ?? null)
const isMine = (ticket: ServiceTicket) => Boolean(auth.user?.id) && ticket.assignedToId === auth.user?.id

const columns = computed(() => TICKET_STATUSES.filter((meta) => showClosed.value || !CLOSED_STATUSES.includes(meta.value)))

// Filtro inteligente: equipo deducido, etiquetas y búsqueda por palabras (9-dic-2026).
const { search, mineOnly, typeFilter, deviceFilter, tagFilter, deviceOptions, tagOptions, visible, statusBreakdown, active, clear } = useTicketFilters(tickets, isMine)

// "Cómo va" cuenta lo que se ve: sin entregados ni cancelados salvo que se muestren.
const pulse = computed(() => statusBreakdown.value.filter((item) => showClosed.value || !CLOSED_STATUSES.includes(item.value)))
const shown = computed(() => pulse.value.reduce((sum, item) => sum + item.count, 0))

// Lo más reciente arriba; la tarjeta recién movida va primero para que se vea dónde quedó.
const byStatus = computed(() => {
  const result: Record<string, ServiceTicket[]> = {}
  for (const ticket of visible.value) (result[ticket.status] ??= []).push(ticket)
  for (const list of Object.values(result)) list.sort((a, b) => Number(b._id === justMoved.value) - Number(a._id === justMoved.value) || newestFirst(a, b))
  return result
})

const openTickets = computed(() => tickets.value.filter((ticket) => !CLOSED_STATUSES.includes(ticket.status)))
const kpis = computed(() => {
  const today = new Date().toDateString()
  return [
    { label: 'Necesitan atención', value: openTickets.value.filter((ticket) => ticket.status === 'atencion').length, warn: true },
    { label: 'Abiertos', value: openTickets.value.length },
    { label: 'Sin asignar', value: openTickets.value.filter((ticket) => !ticket.assignedTo).length },
    { label: 'Llegaron hoy', value: tickets.value.filter((ticket) => new Date(ticket.createdAt).toDateString() === today).length },
  ]
})
// Primera carga sin datos: esqueletos; un refresco con datos ya visibles solo gira el botón.
const firstLoad = computed(() => loading.value && !tickets.value.length)
const filteredOut = computed(() => active.value && shown.value === 0 && tickets.value.length > 0)
const mineCount = computed(() => openTickets.value.filter(isMine).length)
const closedCount = computed(() => tickets.value.length - openTickets.value.length)

const openFromQuery = () => {
  const code = route.query.ticket
  const found = typeof code === 'string' ? tickets.value.find((ticket) => ticket.ticketNumber === code) : null
  if (found) selectedId.value = found._id
}
watch(() => route.query.ticket, openFromQuery)

onMounted(async () => {
  void auth.loadUser()
  if (auth.isAdmin) listAssignees().then((list) => (assignees.value = list)).catch(() => undefined)
  await load()
  openFromQuery()
})
</script>

<template>
  <div class="tickets-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i> Servicio técnico</p>
        <h1>Tickets y <em>suministros</em></h1>
        <p v-if="auth.isTecnico">Toma un ticket, arrástralo a la columna de su estado y deja notas de lo que hiciste.</p>
        <p v-else>Lo que registra Mila por WhatsApp. Arrastra cada tarjeta a la columna de su estado.</p>
      </div>
      <button class="refresh" type="button" :disabled="loading" @click="load()">
        <i :class="loading ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-rotate'" aria-hidden="true"></i> Actualizar
      </button>
    </header>

    <Transition name="fade">
      <p v-if="notice" class="notice ok" role="status"><i class="fa-solid fa-circle-check" aria-hidden="true"></i>{{ notice }}</p>
    </Transition>

    <section class="kpis" data-admin-reveal aria-label="Resumen de tickets">
      <div v-for="kpi in kpis" :key="kpi.label" class="kpi" :class="{ warn: kpi.warn }">
        <BaseSkeleton v-if="firstLoad" width="44px" height="31px" radius="6px" />
        <strong v-else>{{ kpi.value }}</strong>
        <span>{{ kpi.label }}</span>
      </div>
    </section>

    <TicketFilters
      v-model:search="search"
      v-model:mine-only="mineOnly"
      v-model:show-closed="showClosed"
      v-model:type-filter="typeFilter"
      v-model:device-filter="deviceFilter"
      v-model:tag-filter="tagFilter"
      :device-options="deviceOptions"
      :tag-options="tagOptions"
      :breakdown="pulse"
      :shown="shown"
      :mine-count="mineCount"
      :closed-count="closedCount"
      :active="active"
      @clear="clear"
    />

    <TicketBoardSkeleton v-if="firstLoad" :columns="columns" />
    <StatePanel v-else-if="error && !tickets.length" kind="error" title="No pudimos cargar los tickets" :message="error" @retry="load()" />
    <StatePanel
      v-else-if="filteredOut"
      title="Ningún ticket coincide con esos filtros"
      message="Prueba con otras palabras, otra etiqueta u otro equipo."
      icon="fa-solid fa-magnifying-glass"
      action-label="Limpiar filtros"
      @retry="clear"
    />
    <section v-else class="board" data-admin-reveal aria-label="Tablero de tickets">
      <TicketColumn
        v-for="column in columns"
        :key="column.value"
        :status="column.value"
        :label="column.label"
        :icon="column.icon"
        :tickets="byStatus[column.value] ?? []"
        :over="dropTarget === column.value"
        :dragging-id="draggingId"
        :highlight-id="justMoved"
        :is-mine="isMine"
        @open="selectedId = $event._id"
        @dragstart="startDrag"
        @dragend="endDrag"
        @enter="draggingId && (dropTarget = column.value)"
        @leave="dropTarget === column.value && (dropTarget = null)"
        @drop="dropOn(column.value, $event)"
      />
    </section>

    <TicketDetailModal
      :ticket="selected"
      :assignees="assignees"
      :mine="!!selected && isMine(selected)"
      @close="selectedId = null"
      @updated="replace"
      @saved="flash"
    />
  </div>
</template>

<style scoped lang="scss">
.tickets-page {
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

.kpis {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.kpi {
  @include stack(2px);
  flex: 1 1 140px;
  padding: $space-4 $space-5;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;

  strong {
    color: $text-strong;
    font-family: $font-display;
    font-size: 1.75rem;
    font-weight: $weight-black;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  span {
    color: $text-body;
    font-size: $admin-text-sm;
  }

  &.warn {
    border-color: rgba($yellow-deep, 0.35);
    background: $yellow-wash;

    strong {
      color: $yellow-deep;
    }
  }
}

// Tablero: columnas de izquierda a derecha; en el celular se desliza de lado.
.board {
  display: flex;
  align-items: flex-start;
  gap: $space-4;
  overflow-x: auto;
  padding: 2px 2px $space-4;
  scroll-snap-type: x proximity;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
}
</style>
