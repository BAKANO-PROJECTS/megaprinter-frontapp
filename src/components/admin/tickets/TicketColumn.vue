<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { ServiceTicket, TicketStatus } from '@/services/tickets'
import TicketCard from './TicketCard.vue'

/**
 * Columna del tablero: recibe tarjetas arrastradas y muestra de a 30 para que
 * una columna con cientos de tickets no se vuelva lenta.
 */
const PAGE = 30

const props = defineProps<{
  status: TicketStatus
  label: string
  icon: string
  tickets: ServiceTicket[]
  over: boolean
  draggingId: string | null
  highlightId: string | null
  isMine: (ticket: ServiceTicket) => boolean
}>()

const emit = defineEmits<{
  open: [ticket: ServiceTicket]
  dragstart: [id: string]
  dragend: []
  enter: []
  leave: []
  drop: [id: string | null]
}>()

const root = ref<HTMLElement | null>(null)
const limit = ref(PAGE)
const shown = computed(() => props.tickets.slice(0, limit.value))

// Al soltar el puntero sobre una tarjeta hija también llega "dragleave":
// solo se apaga el resaltado si el puntero salió de la columna completa.
const onLeave = (event: DragEvent) => {
  const next = event.relatedTarget as Node | null
  if (!next || !root.value?.contains(next)) emit('leave')
}

const onDrop = (event: DragEvent) => emit('drop', event.dataTransfer?.getData('text/plain') || null)

// La tarjeta recién movida queda arriba de su columna y se lleva a la vista.
watch(
  () => props.highlightId && props.tickets.some((ticket) => ticket._id === props.highlightId),
  async (here) => {
    if (!here) return
    await nextTick()
    root.value?.querySelector(`[data-ticket="${props.highlightId}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
  },
)
</script>

<template>
  <div
    ref="root"
    class="column"
    :class="[status, { over }]"
    @dragenter.prevent="emit('enter')"
    @dragover.prevent="emit('enter')"
    @dragleave="onLeave"
    @drop.prevent="onDrop"
  >
    <header class="column-head">
      <span><i :class="icon" aria-hidden="true"></i> {{ label }}</span>
      <strong>{{ tickets.length }}</strong>
    </header>
    <p v-if="status === 'atencion'" class="column-hint">Lo que la IA no supo clasificar o pide revisión.</p>
    <div class="cards">
      <TicketCard
        v-for="ticket in shown"
        :key="ticket._id"
        :ticket="ticket"
        :mine="isMine(ticket)"
        :dragging="draggingId === ticket._id"
        :highlighted="highlightId === ticket._id"
        @open="emit('open', ticket)"
        @dragstart="emit('dragstart', ticket._id)"
        @dragend="emit('dragend')"
      />
      <button v-if="tickets.length > limit" type="button" class="more" @click="limit += PAGE">
        <i class="fa-solid fa-chevron-down" aria-hidden="true"></i> Ver {{ Math.min(PAGE, tickets.length - limit) }} más
      </button>
      <p v-if="!tickets.length" class="empty-col">{{ over ? 'Suelta aquí' : 'Sin tickets' }}</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.column {
  @include stack($space-3);
  flex: 0 0 min(86vw, 320px);
  max-height: calc(100vh - 140px);
  padding: $space-3;
  border: 2px solid transparent;
  border-radius: $radius-lg;
  background: $surface-sunken;
  scroll-snap-align: start;
  transition: border-color $duration-base $ease-out, background-color $duration-base $ease-out;

  &.atencion {
    border-color: rgba($yellow-deep, 0.3);
    background: $yellow-wash;
  }

  &.over {
    border-color: $cyan;
    border-style: dashed;
    background: $cyan-wash;
  }
}

.column-head {
  @include row($space-2);
  justify-content: space-between;
  padding: $space-1 $space-2 0;
  color: $text-strong;
  font-size: $admin-text-md;
  font-weight: $weight-bold;

  span {
    @include row($space-2);
  }

  i {
    color: $text-muted;
  }

  strong {
    min-width: 28px;
    padding: 2px 8px;
    border-radius: $radius-pill;
    background: $surface-card;
    color: $text-body;
    font-family: $font-mono;
    font-size: $admin-text-xs;
    text-align: center;
  }
}

.atencion .column-head i {
  color: $yellow-deep;
}

.column-hint {
  padding: 0 $space-2;
  color: $yellow-deep;
  font-size: $admin-text-xs;
}

.cards {
  @include stack($space-2);
  @include scroll-area;
  min-height: 96px;
  padding: 2px;
}

.more {
  @include button-secondary;
  justify-content: center;
  padding: $space-2 $space-3;
  font-size: $admin-text-sm;
}

.empty-col {
  padding: $space-6 0;
  border: 1px dashed $border-strong;
  border-radius: $radius-md;
  color: $text-muted;
  font-size: $admin-text-sm;
  text-align: center;
}
</style>
