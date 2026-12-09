import { computed, ref, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { ORDER_STATUSES, type Order } from '@/services/orders'
import { needsTransferReview, orderCode } from '@/components/admin/orderHelpers'

export const SOURCE_OPTIONS = [
  { value: 'all', label: 'Todos los orígenes', icon: 'fa-solid fa-layer-group' },
  { value: 'whatsapp', label: 'WhatsApp', icon: 'fa-brands fa-whatsapp' },
  { value: 'payphone', label: 'Payphone', icon: 'fa-solid fa-credit-card' },
  { value: 'transfer', label: 'Transferencia', icon: 'fa-solid fa-building-columns' },
  { value: 'bot', label: 'Bot de WhatsApp', icon: 'fa-solid fa-robot' },
]

const STATUS_VALUES = ORDER_STATUSES.map((meta) => meta.value as string)
const SOURCE_VALUES = SOURCE_OPTIONS.map((option) => option.value)
const PAID: string[] = ['paid', 'processing', 'shipped', 'delivered']

/** Filtros, búsqueda y cifras del panel de pedidos. */
export function useOrderFilters(orders: Ref<Order[]>) {
  const route = useRoute()

  const search = ref('')
  const statusFilter = ref<string>('all')
  const sourceFilter = ref<string>('all')
  const reviewOnly = ref(false)

  const reviewCount = computed(() => orders.value.filter(needsTransferReview).length)
  // Pagados que todavía no se preparan: el equipo tiene que moverlos.
  const toPrepareCount = computed(() => orders.value.filter((order) => order.status === 'paid').length)
  const openCount = computed(() => orders.value.filter((order) => !['delivered', 'cancelled'].includes(order.status)).length)
  // Lo cobrado en el mes en curso (pedidos con pago confirmado).
  const monthSales = computed(() => {
    const now = new Date()
    return orders.value
      .filter((order) => PAID.includes(order.status))
      .filter((order) => {
        const created = new Date(order.createdAt)
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()
      })
      .reduce((sum, order) => sum + order.totalAmount, 0)
  })

  const countByStatus = computed(() => {
    const counts: Record<string, number> = {}
    for (const order of orders.value) counts[order.status] = (counts[order.status] ?? 0) + 1
    return counts
  })

  const filtered = computed(() => {
    const query = search.value.trim().toLocaleLowerCase()
    return orders.value
      .filter((order) => {
        if (reviewOnly.value && !needsTransferReview(order)) return false
        if (statusFilter.value !== 'all' && order.status !== statusFilter.value) return false
        if (sourceFilter.value === 'bot' && order.channel !== 'whatsapp_bot') return false
        if (!['all', 'bot'].includes(sourceFilter.value) && order.source !== sourceFilter.value) return false
        if (!query) return true
        const haystack = [
          order.customerName,
          order.customerEmail,
          order.customerPhone,
          order._id,
          orderCode(order),
          ...order.items.map((item) => item.name),
        ]
          .join(' ')
          .toLocaleLowerCase()
        return query.split(/\s+/).every((term) => haystack.includes(term))
      })
      // Lo más reciente arriba.
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })

  const hasFilters = computed(
    () => !!search.value.trim() || statusFilter.value !== 'all' || sourceFilter.value !== 'all' || reviewOnly.value,
  )

  const toggleStatus = (status: string) => {
    statusFilter.value = statusFilter.value === status ? 'all' : status
  }

  const clearFilters = () => {
    search.value = ''
    statusFilter.value = 'all'
    sourceFilter.value = 'all'
    reviewOnly.value = false
  }

  // Filtros que llegan en el enlace (desde el dashboard o las alertas).
  const readQuery = () => {
    const status = route.query.status
    const source = route.query.source
    if (typeof status === 'string' && STATUS_VALUES.includes(status)) statusFilter.value = status
    if (typeof source === 'string' && SOURCE_VALUES.includes(source)) sourceFilter.value = source
    if (route.query.transfer === 'in_review') reviewOnly.value = true
    if (typeof route.query.search === 'string') search.value = route.query.search
  }

  return {
    search,
    statusFilter,
    sourceFilter,
    reviewOnly,
    reviewCount,
    toPrepareCount,
    openCount,
    monthSales,
    countByStatus,
    filtered,
    hasFilters,
    toggleStatus,
    clearFilters,
    readQuery,
  }
}
