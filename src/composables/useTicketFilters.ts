import { computed, ref, type Ref } from 'vue'
import { TICKET_STATUSES, type ServiceTicket } from '@/services/tickets'
import { deviceLabel, haystack, inferDevice, matchesQuery, ticketTags } from '@/components/admin/tickets/ticketSmart'

export type TypeFilter = 'todos' | 'servicio_tecnico' | 'suministros'

const DEVICE_ORDER = ['laptop', 'impresora', 'pc', 'monitor', 'otro']

/** Filtros del tablero de tickets: tipo, equipo, etiqueta, míos y búsqueda. */
export function useTicketFilters(tickets: Ref<ServiceTicket[]>, isMine: (ticket: ServiceTicket) => boolean) {
  const search = ref('')
  const mineOnly = ref(false)
  const typeFilter = ref<TypeFilter>('todos')
  const deviceFilter = ref('')
  const tagFilter = ref('')

  // Lo derivado se calcula una vez por lista, no en cada tecla.
  const indexed = computed(() =>
    tickets.value.map((ticket) => ({ ticket, device: inferDevice(ticket), tags: ticketTags(ticket), text: haystack(ticket) })),
  )

  const byType = computed(() =>
    indexed.value.filter(({ ticket }) => (typeFilter.value === 'todos' || ticket.type === typeFilter.value) && (!mineOnly.value || isMine(ticket))),
  )

  const deviceOptions = computed(() => {
    const counts = new Map<string, number>()
    for (const item of byType.value) counts.set(item.device, (counts.get(item.device) ?? 0) + 1)
    return DEVICE_ORDER.filter((key) => counts.has(key)).map((key) => ({ value: key, label: deviceLabel(key), count: counts.get(key)! }))
  })

  const byDevice = computed(() => byType.value.filter((item) => !deviceFilter.value || item.device === deviceFilter.value))

  // Las etiquetas se cuentan dentro del tipo y equipo elegidos: "Laptop" muestra solo las de laptop.
  const tagOptions = computed(() => {
    const counts = new Map<string, number>()
    for (const item of byDevice.value) for (const tag of item.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1]).map(([value, count]) => ({ value, count }))
  })

  const visible = computed(() =>
    byDevice.value
      .filter((item) => (!tagFilter.value || item.tags.includes(tagFilter.value)) && (!search.value.trim() || matchesQuery(item.text, search.value)))
      .map((item) => item.ticket),
  )

  /** Cómo va lo filtrado: cuántos hay en cada estado. */
  const statusBreakdown = computed(() =>
    TICKET_STATUSES.map((meta) => ({ ...meta, count: visible.value.filter((ticket) => ticket.status === meta.value).length })).filter((item) => item.count),
  )

  const active = computed(() => Boolean(search.value.trim() || deviceFilter.value || tagFilter.value || typeFilter.value !== 'todos' || mineOnly.value))

  const clear = () => {
    search.value = ''
    deviceFilter.value = ''
    tagFilter.value = ''
    typeFilter.value = 'todos'
    mineOnly.value = false
  }

  return { search, mineOnly, typeFilter, deviceFilter, tagFilter, deviceOptions, tagOptions, visible, statusBreakdown, active, clear }
}
