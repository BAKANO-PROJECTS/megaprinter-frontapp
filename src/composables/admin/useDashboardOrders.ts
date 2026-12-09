import { computed, ref } from 'vue'
import { listOrders, type Order } from '@/services/orders'
import { errorMessage } from '@/services/http'
import { needsTransferReview } from '@/components/admin/orderHelpers'

/** Pedidos del resumen y sus indicadores. */
export const useDashboardOrders = () => {
  const orders = ref<Order[]>([])
  const loading = ref(true)
  const loaded = ref(false)
  const error = ref('')

  const whatsappPending = computed(() => orders.value.filter((o) => o.status === 'whatsapp').length)
  const paymentPending = computed(() => orders.value.filter((o) => o.status === 'pending').length)
  const inProgress = computed(() =>
    orders.value.filter((o) => o.status === 'paid' || o.status === 'processing' || o.status === 'shipped').length,
  )
  const paidOrders = computed(() => orders.value.filter((o) => ['paid', 'processing', 'shipped', 'delivered'].includes(o.status)))
  const revenue = computed(() => paidOrders.value.reduce((sum, o) => sum + o.totalAmount, 0))
  // Lo más reciente primero, sin depender del orden en que responde la API.
  const recent = computed(() => [...orders.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8))
  const transfersToReview = computed(() => orders.value.filter(needsTransferReview).length)
  const attention = computed(() => whatsappPending.value + paymentPending.value)

  const load = async () => {
    loading.value = true
    error.value = ''
    try {
      orders.value = await listOrders()
      loaded.value = true
    } catch (caught) {
      error.value = errorMessage(caught, 'No pudimos cargar los pedidos.')
    } finally {
      loading.value = false
    }
  }

  return {
    orders,
    loading,
    loaded,
    error,
    whatsappPending,
    paymentPending,
    inProgress,
    revenue,
    recent,
    transfersToReview,
    attention,
    load,
  }
}
