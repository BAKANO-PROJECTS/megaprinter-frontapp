import { computed, ref } from 'vue'
import { getPaymentOrder, type PaymentOrder } from '@/services/orders'
import { errorMessage } from '@/services/http'
import { whatsappLink } from '@/config/brand'

const PAID = ['paid', 'processing', 'delivered']

/** Pedido del enlace privado de pago (/pagar/:token): carga y estado derivado. */
export function usePayOrder(token: string) {
  const order = ref<PaymentOrder | null>(null)
  const loading = ref(true)
  const loadError = ref('')

  const isPaid = computed(() => !!order.value && PAID.includes(order.value.status))
  const isCancelled = computed(() => order.value?.status === 'cancelled' && order.value.source !== 'payphone')

  const supportLink = computed(() =>
    whatsappLink(`Hola Megaprinter, necesito ayuda con el pago de mi pedido ${order.value?.orderNumber ?? ''}.`),
  )

  const load = async () => {
    loading.value = true
    loadError.value = ''
    try {
      order.value = await getPaymentOrder(token)
    } catch (caught) {
      loadError.value = errorMessage(caught, 'No pudimos cargar tu pedido.')
    } finally {
      loading.value = false
    }
  }

  return { order, loading, loadError, isPaid, isCancelled, supportLink, load }
}
