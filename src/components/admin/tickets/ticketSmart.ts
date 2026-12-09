import { CLASSIFICATION_LABEL, DEVICE_LABEL, ticketStatusMeta, type ServiceTicket } from '@/services/tickets'

/**
 * Filtro "inteligente" del tablero (pedido de Diego, 9-dic-2026): el equipo se
 * deduce aunque el campo venga vacío o mal escrito ("Lapto", 93 tickets sin
 * equipo), las etiquetas juntan las del bot con el tipo de servicio, y la
 * búsqueda acepta varias palabras sin tildes ("laptop pantalla").
 */
export const normalize = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim()

const DEVICE_HINTS: Array<[string, RegExp]> = [
  ['laptop', /\b(lap\w*|notebook|portatil\w*|macbook|chromebook|vivobook|ideapad|thinkpad|zenbook)\b/],
  ['impresora', /\b(impresora\w*|imprime|epson|canon|brother|plotter|multifuncion\w*|cabezal|almohadillas?|ecotank|toner|tintas?|cartuchos?)\b/],
  ['pc', /\b(pc|cpu|computador\w*|all in one|todo en uno|torre|escritorio|placa)\b/],
  ['monitor', /\b(monitor\w*)\b/],
]

export const OTHER_DEVICE = 'otro'

export function inferDevice(ticket: ServiceTicket): string {
  if (DEVICE_LABEL[ticket.device]) return ticket.device
  const text = normalize([ticket.device, ticket.category, ticket.issue, ticket.summary?.wants, ticket.summary?.text].join(' '))
  return DEVICE_HINTS.find(([, hint]) => hint.test(text))?.[0] ?? OTHER_DEVICE
}

export const deviceLabel = (key: string) => (key === OTHER_DEVICE ? 'Otros' : DEVICE_LABEL[key] ?? key)

/**
 * Tipo de servicio agrupado: la categoría del bot tiene variantes ("Mantenimiento y
 * limpieza", "Mantenimiento interno y limpieza") y 95 tickets no la tienen; se
 * deduce también del problema para filtrar rápido, p. ej. mantenimiento de laptop.
 */
const SERVICE_HINTS: Array<[string, RegExp]> = [
  ['Mantenimiento y limpieza', /\b(manten\w*|limpieza|limpiar|preventivo)\b/],
  ['Pantalla', /\b(pantalla|display|lcd|imagen|bisagra)\b/],
  ['No enciende', /\b(no (enciende|prende|arranca|da imagen)|placa|mosfet|corto)\b/],
  ['Batería o carga', /\b(bateria|carga|cargador|pin de carga)\b/],
  ['Teclado', /\b(teclado|teclas?)\b/],
  ['Formateo y Windows', /\b(format\w*|windows|virus|sistema operativo|lent[oa])\b/],
  ['SSD o RAM', /\b(ssd|ram|memoria|disco)\b/],
  ['Cabezal o impresión', /\b(cabezal|no imprime|imprime (mal|borroso|rayas)|rayas|almohadillas?)\b/],
  ['Repuestos', /\b(repuestos?|cotiza\w*)\b/],
]

export function serviceKinds(ticket: ServiceTicket): string[] {
  const text = normalize([ticket.category, ticket.issue, ticket.summary?.wants].join(' '))
  return SERVICE_HINTS.filter(([, hint]) => hint.test(text)).map(([label]) => label)
}

/** Etiquetas visibles del ticket: las del bot, el tipo de servicio y si falta asignar. */
export function ticketTags(ticket: ServiceTicket): string[] {
  const tags = [...(ticket.tags ?? []), ...serviceKinds(ticket)]
  if (!tags.length && ticket.category) tags.push(ticket.category)
  const classification = ticket.summary?.classification
  if (classification && classification !== ticket.type && CLASSIFICATION_LABEL[classification]) tags.push(CLASSIFICATION_LABEL[classification])
  if (!ticket.assignedTo) tags.push('Sin asignar')
  return [...new Set(tags)]
}

const STOPWORDS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y', 'en', 'por', 'para', 'con', 'un', 'una', 'que'])

/** Texto donde busca la barra: datos del ticket más equipo, tipo, estado y etiquetas deducidas. */
export function haystack(ticket: ServiceTicket): string {
  const device = inferDevice(ticket)
  return normalize([
    ticket.ticketNumber, ticket.customerName, ticket.customerPhone, ticket.issue, ticket.device, device, deviceLabel(device),
    ticket.type === 'servicio_tecnico' ? 'servicio tecnico reparacion' : 'suministros repuestos',
    ticketStatusMeta(ticket.status).label, ticket.assignedTo, ticket.summary?.text, ticket.summary?.wants, ...ticketTags(ticket),
  ].filter(Boolean).join(' '))
}

/** Cada palabra de la búsqueda tiene que aparecer (en cualquier orden). */
export function matchesQuery(text: string, query: string): boolean {
  const words = normalize(query).split(' ').filter((word) => word && !STOPWORDS.has(word))
  return words.every((word) => text.includes(word))
}

/** Color e ícono de cada etiqueta: el mismo en la tarjeta y en el filtro para relacionarlos. */
export interface TagLook { tone: string; icon: string }

const TAG_LOOKS: Record<string, TagLook> = {
  laptop: { tone: 'blue', icon: 'fa-solid fa-laptop' },
  impresora: { tone: 'violet', icon: 'fa-solid fa-print' },
  pc: { tone: 'teal', icon: 'fa-solid fa-desktop' },
  monitor: { tone: 'slate', icon: 'fa-solid fa-tv' },
  otro: { tone: 'slate', icon: 'fa-solid fa-circle-question' },
  'Mantenimiento y limpieza': { tone: 'green', icon: 'fa-solid fa-broom' },
  Pantalla: { tone: 'sky', icon: 'fa-solid fa-display' },
  'No enciende': { tone: 'red', icon: 'fa-solid fa-power-off' },
  'Batería o carga': { tone: 'amber', icon: 'fa-solid fa-battery-quarter' },
  Teclado: { tone: 'indigo', icon: 'fa-solid fa-keyboard' },
  'Formateo y Windows': { tone: 'cyan', icon: 'fa-brands fa-windows' },
  'SSD o RAM': { tone: 'pink', icon: 'fa-solid fa-memory' },
  'Cabezal o impresión': { tone: 'violet', icon: 'fa-solid fa-droplet' },
  Repuestos: { tone: 'orange', icon: 'fa-solid fa-gears' },
  'Cotización de repuestos': { tone: 'orange', icon: 'fa-solid fa-file-invoice-dollar' },
  'Sin asignar': { tone: 'slate', icon: 'fa-solid fa-user' },
}

export const tagLook = (key: string): TagLook => TAG_LOOKS[key] ?? { tone: 'slate', icon: 'fa-solid fa-tag' }

/** Lo que se pinta en la tarjeta: equipo primero y luego el tipo de servicio (sin "Sin asignar", ya va abajo). */
export function cardTags(ticket: ServiceTicket): Array<{ key: string; label: string }> {
  const device = inferDevice(ticket)
  const tags = ticketTags(ticket).filter((tag) => tag !== 'Sin asignar').map((tag) => ({ key: tag, label: tag }))
  return [{ key: device, label: deviceLabel(device) }, ...tags]
}
