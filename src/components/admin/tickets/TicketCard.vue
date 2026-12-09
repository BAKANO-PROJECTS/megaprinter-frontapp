<script setup lang="ts">
import type { ServiceTicket } from '@/services/tickets'
import { headline, priceLabel, waitingFor } from './ticketFormat'

/** Tarjeta de un ticket en el tablero: se arrastra a otra columna o se abre con clic. */
defineProps<{ ticket: ServiceTicket; mine: boolean; dragging: boolean; highlighted: boolean }>()
const emit = defineEmits<{ open: []; dragstart: []; dragend: [] }>()

const onDragStart = (event: DragEvent, id: string) => {
  // Firefox no empieza a arrastrar si no hay datos en el dataTransfer.
  event.dataTransfer?.setData('text/plain', id)
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  emit('dragstart')
}
</script>

<template>
  <button
    type="button"
    class="card"
    :class="{ dragging, highlighted }"
    :data-ticket="ticket._id"
    draggable="true"
    @dragstart="onDragStart($event, ticket._id)"
    @dragend="emit('dragend')"
    @click="emit('open')"
  >
    <span class="card-top">
      <span class="number">
        <i :class="ticket.type === 'suministros' ? 'fa-solid fa-box-open' : 'fa-solid fa-screwdriver-wrench'" aria-hidden="true"></i>
        {{ ticket.ticketNumber }}
        <i v-if="ticket.photos?.length" class="fa-solid fa-camera photo-flag" aria-label="Con fotos"></i>
      </span>
      <time :datetime="ticket.createdAt">{{ waitingFor(ticket.createdAt) }}</time>
    </span>
    <strong class="customer">{{ ticket.customerName || ticket.customerPhone }}</strong>
    <span v-if="ticket.tags?.length" class="tags">
      <span v-for="tag in ticket.tags" :key="tag" class="tag"><i class="fa-solid fa-tag" aria-hidden="true"></i> {{ tag }}</span>
    </span>
    <span class="want">{{ headline(ticket) }}</span>
    <span v-if="ticket.summary?.needsAttention && ticket.summary.reason" class="reason">
      <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> {{ ticket.summary.reason }}
    </span>
    <span class="card-foot">
      <span class="assignee" :class="{ empty: !ticket.assignedTo, mine }">
        <i :class="mine ? 'fa-solid fa-user-check' : 'fa-solid fa-user'" aria-hidden="true"></i>
        {{ mine ? 'Tú' : ticket.assignedTo || 'Sin asignar' }}
      </span>
      <span class="price">{{ priceLabel(ticket) }}</span>
    </span>
  </button>
</template>

<style scoped lang="scss">
.card {
  @include stack($space-2);
  flex: none;
  width: 100%;
  padding: $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;
  box-shadow: $shadow-xs;
  color: inherit;
  text-align: left;
  cursor: grab;
  user-select: none;
  @include focus-ring;
  transition: border-color $duration-base $ease-out, box-shadow $duration-base $ease-out, transform $duration-base $ease-out,
    opacity $duration-base $ease-out;

  @media (hover: hover) {
    &:hover {
      border-color: $cyan-soft;
      box-shadow: $shadow-md;
      transform: translateY(-1px);
    }
  }

  &:active {
    cursor: grabbing;
  }

  &.dragging {
    opacity: 0.4;
    border-style: dashed;
  }

  // La tarjeta recién movida se marca para que se vea dónde quedó.
  &.highlighted {
    border-color: $cyan;
    box-shadow: 0 0 0 3px rgba($cyan, 0.25), $shadow-md;
  }
}

.card-top,
.card-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.card-top time {
  color: $text-muted;
  font-size: $admin-text-xs;
}

.number {
  @include mono-data($text-body, $admin-text-xs);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: $weight-medium;

  i {
    color: $text-muted;
  }
}

.photo-flag {
  font-size: $admin-text-xs;
}

.customer {
  color: $text-strong;
  font-size: $admin-text-base;
  font-weight: $weight-bold;
  line-height: 1.3;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: $space-1;
}

.tag {
  @include admin-badge($cyan-deep, $surface-sunken);
  display: inline-flex;
  align-items: center;
  gap: $space-1;
}

.want {
  display: -webkit-box;
  overflow: hidden;
  color: $text-body;
  font-size: $admin-text-md;
  line-height: 1.45;
  overflow-wrap: anywhere;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.reason {
  @include row(6px, flex-start);
  padding: 6px $space-2;
  border-radius: $radius-sm;
  background: $yellow-wash;
  color: $yellow-deep;
  font-size: $admin-text-xs;
  font-weight: $weight-semibold;
}

.card-foot {
  padding-top: $space-2;
  border-top: 1px solid $border-subtle;
}

.assignee {
  @include admin-badge($cyan-dark, $cyan-wash);

  &.empty {
    background: $surface-sunken;
    color: $text-muted;
    font-weight: $weight-medium;
  }

  &.mine {
    background: $key-900;
    color: $text-on-dark;
  }
}

.price {
  @include mono-data($text-strong, $admin-text-xs);
  font-weight: $weight-medium;
}
</style>
