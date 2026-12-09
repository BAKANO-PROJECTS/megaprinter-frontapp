import { DEVICE_LABEL, ticketStatusMeta, type ServiceTicket, type TicketStatus } from '@/services/tickets'

/** Textos de las tarjetas y del detalle de un ticket. */

export const CLOSED_STATUSES: TicketStatus[] = ['entregado', 'cancelado']

export const deviceName = (key: string) => DEVICE_LABEL[key] ?? key

export const headline = (ticket: ServiceTicket) =>
  ticket.summary?.wants || `${ticket.type === 'servicio_tecnico' && ticket.device ? `${deviceName(ticket.device)} · ` : ''}${ticket.issue}`

export const waitingFor = (iso: string) => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  return hours < 24 ? `hace ${hours} h` : `hace ${Math.round(hours / 24)} d`
}

export const priceLabel = (ticket: ServiceTicket) =>
  ticket.finalPrice != null
    ? `$${ticket.finalPrice.toFixed(2)} final`
    : ticket.priceMin != null
      ? ticket.priceMin === ticket.priceMax
        ? `Desde $${ticket.priceMin}`
        : `$${ticket.priceMin} – $${ticket.priceMax} ref.`
      : 'Por cotizar'

export const waLink = (ticket: ServiceTicket) => {
  const digits = ticket.customerPhone.replace(/\D/g, '')
  const greeting = `Hola ${ticket.customerName.split(' ')[0] || ''}, te escribimos de Megaprinter por tu solicitud ${ticket.ticketNumber}.`
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(greeting)}` : ''
}

/** Notas, cambios de estado y asignaciones en una sola línea de tiempo. */
export const historyOf = (ticket: ServiceTicket) =>
  [
    ...ticket.notes.map((item) => ({ at: item.at, icon: 'fa-solid fa-note-sticky', text: item.text, by: item.by })),
    ...ticket.statusHistory.map((item) => ({ at: item.at, icon: 'fa-solid fa-arrow-right', text: ticketStatusMeta(item.status).label, by: item.by })),
    ...(ticket.assignHistory ?? []).map((item) => ({
      at: item.at,
      icon: 'fa-solid fa-user',
      text: item.to ? `Asignado a ${item.to}` : 'Quedó sin asignar',
      by: item.by,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at))

/** Lo más reciente arriba (pedido del cliente). */
export const newestFirst = (a: ServiceTicket, b: ServiceTicket) => b.createdAt.localeCompare(a.createdAt)
