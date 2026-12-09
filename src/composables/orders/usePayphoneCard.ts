import { nextTick, ref, type Ref } from 'vue'
import { createPaymentIntent, getPayphoneConfig, type PaymentOrder } from '@/services/orders'
import { errorMessage } from '@/services/http'

declare const PPaymentButtonBox: new (config: Record<string, unknown>) => {
  render: (containerId: string) => void
}

/** Pago con tarjeta desde el enlace de pago: prepara la intención y monta la caja de Payphone. */
export function usePayphoneCard(order: Ref<PaymentOrder | null>, token: string) {
  const showCard = ref(false)
  const cardReady = ref(false)
  const cardLoading = ref(false)
  const cardError = ref('')

  const waitForBox = () => {
    const container = document.querySelector('#pp-button')
    if (!container) return
    const observer = new MutationObserver(() => {
      if (container.childElementCount) {
        cardReady.value = true
        observer.disconnect()
      }
    })
    observer.observe(container, { childList: true })
    window.setTimeout(() => {
      observer.disconnect()
      cardReady.value = true
    }, 4000)
  }

  const payWithCard = async () => {
    if (!order.value) return
    cardLoading.value = true
    cardError.value = ''
    try {
      if (typeof PPaymentButtonBox === 'undefined') {
        throw new Error('El servicio de pago no cargó. Revisa tu conexión o escríbenos por WhatsApp.')
      }
      const [config, intent] = await Promise.all([getPayphoneConfig(), createPaymentIntent(token)])
      showCard.value = true
      cardReady.value = false
      await nextTick()
      document.querySelector('#pp-button')?.replaceChildren()

      const amountInCents = Math.round(intent.amount * 100)
      const digits = intent.customerPhone.replace(/\D/g, '')
      new PPaymentButtonBox({
        token: config.token,
        storeId: config.storeId,
        clientTransactionId: intent.clientTransactionId,
        amount: amountInCents,
        amountWithoutTax: amountInCents,
        currency: 'USD',
        reference: `Pedido Megaprinter ${order.value.orderNumber}`,
        lang: 'es',
        defaultMethod: 'card',
        timeZone: -5,
        responseUrl: `${window.location.origin}/pay-response`,
        cancellationUrl: `${window.location.origin}/pay-response`,
        ...(digits ? { phoneNumber: digits.startsWith('593') ? `+${digits}` : `+593${digits.replace(/^0/, '')}` } : {}),
        email: intent.customerEmail,
      }).render('pp-button')
      waitForBox()
    } catch (caught) {
      showCard.value = false
      cardError.value = errorMessage(caught, 'No fue posible preparar el pago. Intenta de nuevo en un momento.')
    } finally {
      cardLoading.value = false
    }
  }

  return { showCard, cardReady, cardLoading, cardError, payWithCard }
}
