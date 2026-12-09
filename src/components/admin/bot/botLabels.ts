import type { BotStage } from '@/services/bot'

/** Mismos nombres que los flujos de BuilderBot (con su ícono), para leer el panel y el bot igual. */
export interface RouteInfo {
  label: string
  icon: string
  tone: string
}

export const ROUTE_META: Record<string, RouteInfo> = {
  conversation: { label: 'Conversación', icon: 'fa-solid fa-comment', tone: 'neutral' },
  catalog: { label: 'Catálogo', icon: 'fa-solid fa-book-open', tone: 'neutral' },
  confirmOrder: { label: 'Confirmando pedido', icon: 'fa-solid fa-receipt', tone: 'info' },
  checkoutCard: { label: 'Checkout tarjeta', icon: 'fa-solid fa-credit-card', tone: 'ok' },
  checkoutTransfer: { label: 'Checkout transferencia', icon: 'fa-solid fa-building-columns', tone: 'ok' },
  checkoutAdvisor: { label: 'Checkout asesor', icon: 'fa-solid fa-user-tie', tone: 'warn' },
  awaitingReceipt: { label: 'Esperar comprobante', icon: 'fa-solid fa-camera', tone: 'info' },
  receiptReceived: { label: 'Comprobante recibido', icon: 'fa-solid fa-receipt', tone: 'ok' },
  searchOrder: { label: 'Consultar pedido', icon: 'fa-solid fa-box', tone: 'neutral' },
  human: { label: 'Asesor humano', icon: 'fa-solid fa-hand', tone: 'warn' },
  media: { label: 'Imágenes y comprobantes', icon: 'fa-solid fa-image', tone: 'neutral' },
}

export const routeMeta = (route: string): RouteInfo =>
  ROUTE_META[route] ?? { label: route || '—', icon: 'fa-solid fa-circle-dot', tone: 'neutral' }

/** Endpoint que atendió cada paso, con el nombre del flujo que lo llama. */
export const ENDPOINT_META: Record<string, { label: string; icon: string }> = {
  brain: { label: 'Principal', icon: 'fa-solid fa-brain' },
  conversation: { label: 'Conversación', icon: 'fa-solid fa-comment' },
  catalog: { label: 'Catálogo', icon: 'fa-solid fa-book-open' },
  checkout: { label: 'Checkout', icon: 'fa-solid fa-cart-shopping' },
  'search-order': { label: 'Consultar pedido', icon: 'fa-solid fa-box' },
  human: { label: 'Asesor humano', icon: 'fa-solid fa-hand' },
  media: { label: 'Imágenes', icon: 'fa-solid fa-image' },
  'transfer-receipt': { label: 'Imágenes', icon: 'fa-solid fa-image' },
  assistant: { label: 'Conversación', icon: 'fa-solid fa-comment' },
}

export const endpointMeta = (endpoint: string) => ENDPOINT_META[endpoint] ?? { label: endpoint, icon: 'fa-solid fa-plug' }
export const endpointLabel = (endpoint: string) => endpointMeta(endpoint).label

export const STAGE_META: Record<BotStage, { label: string; icon: string }> = {
  idle: { label: 'Explorando', icon: 'fa-solid fa-compass' },
  choosing: { label: 'Eligiendo producto', icon: 'fa-solid fa-list-ol' },
  name: { label: 'Pidiendo nombre', icon: 'fa-solid fa-user' },
  email: { label: 'Pidiendo correo', icon: 'fa-solid fa-envelope' },
  address: { label: 'Pidiendo dirección', icon: 'fa-solid fa-location-dot' },
  payment: { label: 'Eligiendo pago', icon: 'fa-solid fa-wallet' },
  bank: { label: 'Eligiendo banco', icon: 'fa-solid fa-building-columns' },
  confirm: { label: 'Confirmando pedido', icon: 'fa-solid fa-clipboard-check' },
  ordered: { label: 'Pedido creado', icon: 'fa-solid fa-circle-check' },
}

export const stageMeta = (stage: string) => STAGE_META[stage as BotStage] ?? { label: stage, icon: 'fa-solid fa-circle' }

/** Pasos del embudo en orden, para dibujar el avance del cliente. */
export const FUNNEL: BotStage[] = ['idle', 'choosing', 'name', 'email', 'address', 'payment', 'bank', 'confirm', 'ordered']

export const paymentLabel = (method: string | null) =>
  method === 'card' ? 'Tarjeta' : method === 'transfer' ? 'Transferencia' : 'Sin definir'

/** "hace 3 min", "hace 2 h" o la fecha. */
export function timeAgo(value?: string | null) {
  if (!value) return '—'
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000)
  if (seconds < 45) return 'ahora'
  if (seconds < 3600) return `hace ${Math.round(seconds / 60)} min`
  if (seconds < 86400) return `hace ${Math.round(seconds / 3600)} h`
  return new Date(value).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })
}

export const timeOf = (value: string) =>
  new Date(value).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

/** Texto de WhatsApp (*negrita*, ~tachado~) a HTML seguro para mostrarlo en el panel. */
export function whatsappHtml(text: string) {
  const escaped = text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
  return escaped
    .replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>')
    .replace(/~([^~\n]+)~/g, '<s>$1</s>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
}

export const waLink = (phone: string) => (phone.startsWith('lid:') ? '' : `https://wa.me/${phone.replace(/\D/g, '')}`)
