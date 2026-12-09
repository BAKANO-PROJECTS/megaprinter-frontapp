import { computed, ref } from 'vue'
import {
  listOrders,
  orderStatusMeta,
  reviewTransfer,
  updateOrderStatus,
  updateShipping,
  type Order,
  type OrderStatus,
} from '@/services/orders'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'
import { formatMoney, orderCode } from '@/components/admin/orderHelpers'

type ShippingData = { carrier: string; trackingNumber: string; file: File | null }

/**
 * Estado del panel de pedidos: carga de la lista, pedido abierto en el modal
 * y las acciones que cambian un pedido (estado, revisión de transferencia, guía).
 */
export function useOrdersAdmin() {
  const dialog = useDialogStore()

  const orders = ref<Order[]>([])
  const loading = ref(true)
  const error = ref('')
  const notice = ref('')
  const busyId = ref('')
  const selected = ref<Order | null>(null)

  let noticeTimer: ReturnType<typeof setTimeout> | undefined
  const flash = (text: string) => {
    notice.value = text
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => (notice.value = ''), 4000)
  }

  const load = async () => {
    loading.value = true
    error.value = ''
    try {
      orders.value = await listOrders()
    } catch (caught) {
      error.value = errorMessage(caught, 'No pudimos cargar los pedidos.')
    } finally {
      loading.value = false
    }
  }

  // Reemplaza el pedido en la lista y en el modal con la versión del servidor.
  const apply = (updated: Order) => {
    orders.value = orders.value.map((item) => (item._id === updated._id ? { ...item, ...updated } : item))
    if (selected.value?._id === updated._id) selected.value = { ...selected.value, ...updated }
  }

  const changeStatus = async (order: Order, status: OrderStatus) => {
    if (order.status === status) return
    const from = orderStatusMeta(order.status).label
    const to = orderStatusMeta(status).label

    const confirmed = await dialog.confirm({
      title: '¿Cambiar estado del pedido?',
      message: `Pasará de «${from}» a «${to}».`,
      detail: `${order.customerName} · ${formatMoney(order.totalAmount)}`,
      confirmLabel: 'Cambiar estado',
      tone: status === 'cancelled' ? 'danger' : 'default',
      icon: orderStatusMeta(status).icon,
    })
    if (!confirmed) return

    busyId.value = order._id
    try {
      apply(await updateOrderStatus(order._id, status))
      flash(`Pedido de ${order.customerName} ahora está en «${to}». Le enviamos un correo con la novedad.`)
    } catch (caught) {
      await dialog.notify({
        title: 'No se pudo cambiar el estado',
        message: errorMessage(caught, 'Intenta nuevamente en unos segundos.'),
        tone: 'danger',
      })
    } finally {
      busyId.value = ''
    }
  }

  const applyReview = async (order: Order, decision: 'approve' | 'reject', note: string) => {
    const approve = decision === 'approve'
    const confirmed = await dialog.confirm({
      title: approve ? '¿Aprobar la transferencia?' : '¿Rechazar el comprobante?',
      message: approve
        ? 'El pedido pasará a «Pagado». Confírmalo solo si ya viste el dinero en la cuenta.'
        : 'El pedido sigue pendiente y el cliente puede enviar otro comprobante.',
      detail: `${orderCode(order)} · ${order.customerName} · ${formatMoney(order.totalAmount)}`,
      confirmLabel: approve ? 'Aprobar pago' : 'Rechazar',
      tone: approve ? 'success' : 'danger',
      icon: approve ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-xmark',
    })
    if (!confirmed) return

    busyId.value = order._id
    try {
      apply(await reviewTransfer(order._id, decision, note))
      flash(approve ? `Pago de ${order.customerName} aprobado: el pedido está «Pagado».` : `Comprobante de ${order.customerName} rechazado.`)
    } catch (caught) {
      await dialog.notify({
        title: 'No se pudo guardar la revisión',
        message: errorMessage(caught, 'Intenta nuevamente en unos segundos.'),
        tone: 'danger',
      })
    } finally {
      busyId.value = ''
    }
  }

  const saveShipping = async (order: Order, data: ShippingData) => {
    busyId.value = order._id
    try {
      apply(await updateShipping(order._id, data))
      flash(`Guía guardada: el pedido de ${order.customerName} está «Enviado» y le llegó la guía por correo.`)
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo guardar la guía', message: errorMessage(caught, 'Intenta nuevamente.'), tone: 'danger' })
    } finally {
      busyId.value = ''
    }
  }

  // Primera carga (o reintento sin datos): la lista muestra skeletons. Con datos
  // ya visibles, «Actualizar» solo hace girar el botón.
  const firstLoad = computed(() => loading.value && !orders.value.length)

  return { orders, loading, firstLoad, error, notice, busyId, selected, load, changeStatus, applyReview, saveShipping }
}
