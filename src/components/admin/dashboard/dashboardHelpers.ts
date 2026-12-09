import type { Order } from '@/services/orders'
import { formatDate } from '@/components/admin/orderHelpers'

const ACTIVITY_TEXT: Record<Order['source'], string> = {
  whatsapp: 'Solicitó contacto por WhatsApp',
  payphone: 'Inició un pago con Payphone',
  transfer: 'Pagará por transferencia',
}

export const activityText = (order: Order) =>
  `${ACTIVITY_TEXT[order.source] ?? 'Registró un pedido'}${order.channel === 'whatsapp_bot' ? ' · vía bot' : ''}`

export const timeAgo = (iso: string) => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (minutes < 1) return 'ahora'
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `hace ${hours} h`
  const days = Math.round(hours / 24)
  return days < 7 ? `hace ${days} d` : formatDate(iso)
}
