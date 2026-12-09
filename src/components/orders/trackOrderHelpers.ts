import type { OrderStatus, TrackedOrder } from '@/services/orders'

export const money = (value: number) => `$${value.toFixed(2)}`

export const date = (value?: string) =>
  value ? new Date(value).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' }) : ''

/** Pasos visibles para el cliente una vez que pagó. */
export const TRACK_STEPS: Array<{ status: OrderStatus; label: string; icon: string }> = [
  { status: 'paid', label: 'Pago confirmado', icon: 'fa-solid fa-circle-check' },
  { status: 'processing', label: 'En preparación', icon: 'fa-solid fa-box-open' },
  { status: 'shipped', label: 'Enviado', icon: 'fa-solid fa-truck-fast' },
  { status: 'delivered', label: 'Entregado', icon: 'fa-solid fa-house-circle-check' },
]

const STATUS_TEXT: Record<string, string> = {
  pending: 'Esperando el pago',
  whatsapp: 'Un asesor te contactará',
  paid: 'Pago confirmado',
  processing: 'En preparación',
  shipped: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

export const statusText = (item: TrackedOrder) => {
  if (item.status === 'pending' && item.source === 'transfer') {
    if (item.transferStatus === 'in_review') return 'Comprobante en revisión'
    if (item.transferStatus === 'rejected') return 'Comprobante no válido: sube otro'
    return 'Esperando la transferencia'
  }
  return STATUS_TEXT[item.status] ?? item.status
}
