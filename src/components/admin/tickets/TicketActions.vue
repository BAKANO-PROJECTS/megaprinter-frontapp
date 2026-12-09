<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppSelect, { type SelectOption } from '@/components/ui/AppSelect.vue'
import { TICKET_STATUSES, type ServiceTicket, type TicketAssignee, type TicketStatus, type updateTicket } from '@/services/tickets'
import { useAuthStore } from '@/stores/auth'
import { formatDate } from '@/components/admin/orderHelpers'
import { historyOf } from './ticketFormat'

type TicketChanges = Parameters<typeof updateTicket>[1]

/**
 * Estado, responsable, notas e historial del ticket. El técnico mueve estados,
 * deja notas y toma o suelta tickets; precio final y asignar a otro son del admin.
 */
const props = defineProps<{ ticket: ServiceTicket; saving: boolean; assignees: TicketAssignee[]; mine: boolean }>()
const emit = defineEmits<{ save: [data: TicketChanges, message: string, done?: () => void] }>()
const auth = useAuthStore()

const note = ref('')
const finalPrice = ref('')
const assignedToId = ref('')

const reset = () => {
  note.value = ''
  finalPrice.value = props.ticket.finalPrice != null ? String(props.ticket.finalPrice) : ''
  assignedToId.value = props.ticket.assignedToId ?? ''
}
watch(() => props.ticket._id, reset, { immediate: true })
watch(() => props.ticket.assignedToId, (id) => (assignedToId.value = id ?? ''))

const assigneeOptions = computed<SelectOption[]>(() => [
  { value: '', label: 'Sin asignar', icon: 'fa-regular fa-circle' },
  ...props.assignees.map((person) => ({
    value: person.id,
    label: person.name,
    icon: person.role === 'tecnico' ? 'fa-solid fa-user-gear' : 'fa-solid fa-user-shield',
    description: person.role === 'tecnico' ? 'Técnico' : 'Admin',
  })),
])

const history = computed(() => historyOf(props.ticket))

const changeStatus = (status: TicketStatus, label: string) => emit('save', { status }, `${props.ticket.ticketNumber} ahora está «${label}».`)

const saveDetails = () => {
  const data: TicketChanges = {}
  // El técnico no envía precio ni asignación: el backend se los rechazaría.
  if (auth.isAdmin) {
    const value = finalPrice.value.trim()
    data.finalPrice = value === '' ? null : Number(value)
    if (assignedToId.value !== (props.ticket.assignedToId ?? '')) data.assignedToId = assignedToId.value || null
  }
  if (note.value.trim()) data.note = note.value.trim()
  if (!Object.keys(data).length) return
  emit('save', data, 'Ticket actualizado.', () => (note.value = ''))
}

const toggleMine = () => {
  if (!auth.user) return
  const taking = !props.mine
  emit('save', { assignedToId: taking ? auth.user.id : null }, `${taking ? 'Tomaste' : 'Soltaste'} ${props.ticket.ticketNumber}.`)
}
</script>

<template>
  <section class="block">
    <p class="eyebrow">Estado</p>
    <div class="status-buttons">
      <button
        v-for="meta in TICKET_STATUSES"
        :key="meta.value"
        type="button"
        :class="{ active: ticket.status === meta.value }"
        :aria-pressed="ticket.status === meta.value"
        :disabled="saving || ticket.status === meta.value"
        @click="changeStatus(meta.value, meta.label)"
      >
        <i :class="meta.icon" aria-hidden="true"></i> {{ meta.label }}
      </button>
    </div>
  </section>

  <section class="block">
    <p class="eyebrow">A cargo</p>
    <div class="owner">
      <span class="assignee" :class="{ empty: !ticket.assignedTo, mine }">
        <i :class="mine ? 'fa-solid fa-user-check' : 'fa-solid fa-user'" aria-hidden="true"></i>
        {{ mine ? `Tú (${ticket.assignedTo})` : ticket.assignedTo || 'Sin asignar' }}
      </span>
      <button v-if="auth.user && (mine || auth.isAdmin || !ticket.assignedToId)" type="button" class="ghost-btn small" :disabled="saving" @click="toggleMine">
        <i :class="mine ? 'fa-solid fa-hand' : 'fa-solid fa-hand-holding'" aria-hidden="true"></i>
        {{ mine ? 'Soltar ticket' : 'Tomar ticket' }}
      </button>
    </div>
    <p v-if="auth.isTecnico && ticket.assignedToId && !mine" class="hint">Lo atiende otra persona. Si debes tomarlo, pide a un administrador que lo reasigne.</p>
  </section>

  <form class="block form" @submit.prevent="saveDetails">
    <p class="eyebrow">{{ auth.isAdmin ? 'Atención' : 'Nota' }}</p>
    <label v-if="auth.isAdmin" class="field">
      <span>Precio final (USD)</span>
      <input v-model="finalPrice" inputmode="decimal" placeholder="Después del diagnóstico" />
    </label>
    <div v-if="auth.isAdmin" class="field">
      <span>Asignar a</span>
      <AppSelect v-model="assignedToId" :options="assigneeOptions" size="sm" icon="fa-solid fa-user" searchable search-placeholder="Buscar persona…" aria-label="Asignar a" />
    </div>
    <label class="field wide">
      <span>Nueva nota</span>
      <textarea v-model="note" rows="2" maxlength="1000" placeholder="Ej.: cliente trae el equipo el lunes"></textarea>
    </label>
    <button type="submit" class="primary" :disabled="saving">
      <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'" aria-hidden="true"></i> Guardar
    </button>
  </form>

  <section v-if="history.length" class="block">
    <p class="eyebrow">Historial</p>
    <ul class="history">
      <li v-for="(entry, index) in history" :key="index">
        <span><i :class="entry.icon" aria-hidden="true"></i> {{ entry.text }}<small v-if="entry.by"> · {{ entry.by }}</small></span>
        <time>{{ formatDate(entry.at) }}</time>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.eyebrow {
  @include admin-eyebrow;
}

.block {
  @include stack($space-3);
}

.status-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;

  button {
    @include button-secondary;
    min-height: 44px;
    padding: $space-2 $space-3;
    font-size: $admin-text-sm;

    &.active {
      border-color: $key-900;
      background: $key-900;
      color: $text-on-dark;
      opacity: 1;
    }
  }
}

.owner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3;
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

.hint {
  color: $text-muted;
  font-size: $admin-text-sm;
}

// .block es columna: sin flex-direction: row el flex-basis de cada campo se
// volvía altura y quedaban huecos enormes entre campos.
.form {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: flex-end;

  .eyebrow {
    flex: 1 1 100%;
  }
}

.field {
  @include admin-field;
  flex: 1 1 200px;

  &.wide {
    flex-basis: 100%;
  }
}

.primary {
  @include button-primary;
  margin-left: auto;
}

.ghost-btn {
  @include button-secondary;

  &.small {
    min-height: 44px;
    padding: 6px 12px;
    font-size: $admin-text-sm;
  }
}

.history {
  @include stack(0);

  li {
    @include stack(2px);
    position: relative;
    padding: $space-2 0 $space-2 $space-5;
    border-left: 2px solid $border-subtle;
    font-size: $admin-text-md;

    &::before {
      content: '';
      position: absolute;
      top: 14px;
      left: -6px;
      width: 10px;
      height: 10px;
      border: 2px solid $surface-card;
      border-radius: $radius-pill;
      background: $cyan;
    }

    i {
      color: $text-muted;
      font-size: $admin-text-xs;
    }
  }

  small {
    color: $text-muted;
    font-size: $admin-text-sm;
  }

  time {
    @include mono-data($text-muted, $admin-text-xs);
  }
}
</style>
