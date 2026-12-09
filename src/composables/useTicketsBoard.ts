import { onBeforeUnmount, onMounted, ref } from 'vue'
import { listTickets, ticketStatusMeta, updateTicket, type ServiceTicket, type TicketStatus } from '@/services/tickets'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'

/**
 * Estado del tablero de tickets: carga, refresco cada 20 s y mover tarjetas.
 *
 * Bug que corrige (dic-2026): al soltar una tarjeta, un refresco que había
 * salido ANTES de guardar llegaba después y la devolvía a su columna vieja,
 * así que "desaparecía" hasta recargar. Ahora cada cambio local sube un número
 * de versión y una respuesta de lista que salió antes se descarta; además los
 * tickets con un cambio en vuelo conservan su estado local.
 */
export const useTicketsBoard = (onMoved?: (ticket: ServiceTicket) => void) => {
  const dialog = useDialogStore()
  const tickets = ref<ServiceTicket[]>([])
  const loading = ref(true)
  /** Mensaje del API si la última carga visible falló (sin datos se muestra en el tablero). */
  const error = ref('')
  const notice = ref('')
  const draggingId = ref<string | null>(null)
  const dropTarget = ref<TicketStatus | null>(null)
  const justMoved = ref<string | null>(null)

  let version = 0
  const pending = new Map<string, TicketStatus>()

  let noticeTimer: ReturnType<typeof setTimeout> | undefined
  const flash = (text: string) => {
    notice.value = text
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => (notice.value = ''), 4000)
  }

  /** Reemplaza un ticket en la lista (o lo agrega si no estaba). */
  const replace = (updated: ServiceTicket) => {
    version += 1
    const exists = tickets.value.some((ticket) => ticket._id === updated._id)
    tickets.value = exists ? tickets.value.map((ticket) => (ticket._id === updated._id ? updated : ticket)) : [updated, ...tickets.value]
  }

  const load = async (quiet = false) => {
    if (!quiet) loading.value = true
    const startedAt = version
    try {
      const list = await listTickets()
      // Un cambio local llegó mientras esta lista venía en camino: está vieja.
      if (startedAt !== version) return
      tickets.value = list.map((ticket) => (pending.has(ticket._id) ? { ...ticket, status: pending.get(ticket._id)! } : ticket))
      error.value = ''
    } catch (caught) {
      if (quiet) return
      const message = errorMessage(caught, 'Intenta de nuevo.')
      // Sin tickets en pantalla el error se muestra en el tablero; con datos, como aviso.
      if (!tickets.value.length) error.value = message
      else await dialog.notify({ title: 'No pudimos cargar los tickets', message, tone: 'danger' })
    } finally {
      loading.value = false
    }
  }

  /** Cambia el estado de un ticket al instante y lo guarda; si falla, lo regresa. */
  const moveTo = async (id: string, status: TicketStatus) => {
    const ticket = tickets.value.find((item) => item._id === id)
    if (!ticket || ticket.status === status) return
    const previous = ticket.status
    pending.set(id, status)
    replace({ ...ticket, status })
    justMoved.value = id
    try {
      const updated = await updateTicket(id, { status })
      pending.delete(id)
      replace(updated)
      flash(`${ticket.ticketNumber} ahora está «${ticketStatusMeta(status).label}».`)
      onMoved?.(updated)
    } catch (caught) {
      pending.delete(id)
      const current = tickets.value.find((item) => item._id === id)
      if (current) replace({ ...current, status: previous })
      await dialog.notify({ title: 'No se pudo mover', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
    }
  }

  const startDrag = (id: string) => {
    draggingId.value = id
  }

  const endDrag = () => {
    draggingId.value = null
    dropTarget.value = null
  }

  const dropOn = (status: TicketStatus, id: string | null) => {
    const target = id || draggingId.value
    endDrag()
    if (target) void moveTo(target, status)
  }

  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    timer = setInterval(() => !document.hidden && !draggingId.value && load(true), 20000)
  })
  onBeforeUnmount(() => {
    clearInterval(timer)
    clearTimeout(noticeTimer)
  })

  return { tickets, loading, error, notice, draggingId, dropTarget, justMoved, flash, replace, load, moveTo, startDrag, endDrag, dropOn }
}
