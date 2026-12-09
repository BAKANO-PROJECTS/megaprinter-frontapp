import { computed, ref, type Ref } from 'vue'
import { choosePaymentBank, uploadTransferReceipt, type PaymentOrder } from '@/services/orders'
import { errorMessage } from '@/services/http'

/** Pago por transferencia desde el enlace de pago: elegir banco, copiar datos y subir el comprobante. */
export function useTransferPayment(order: Ref<PaymentOrder | null | undefined>, token: string) {
  const uploading = ref(false)
  const uploadError = ref('')
  const copied = ref('')
  const choosingBank = ref('')

  const transferStatus = computed(() => order.value?.transfer?.status ?? 'awaiting_receipt')
  const canUpload = computed(
    () =>
      order.value?.source === 'transfer' &&
      order.value.status === 'pending' &&
      transferStatus.value !== 'approved' &&
      Boolean(order.value.bank),
  )

  // Primero elige el banco; recién ahí se muestra esa cuenta.
  const chooseBank = async (accountId: string) => {
    choosingBank.value = accountId
    uploadError.value = ''
    try {
      order.value = await choosePaymentBank(token, accountId)
    } catch (caught) {
      uploadError.value = errorMessage(caught, 'No pudimos guardar el banco. Intenta de nuevo.')
    } finally {
      choosingBank.value = ''
    }
  }

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      copied.value = label
      window.setTimeout(() => (copied.value = ''), 2000)
    } catch {
      copied.value = ''
    }
  }

  const onFile = async (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      uploadError.value = 'El archivo pesa más de 10 MB. Envía una captura o foto más liviana.'
      return
    }
    uploading.value = true
    uploadError.value = ''
    try {
      order.value = await uploadTransferReceipt(token, file)
    } catch (caught) {
      uploadError.value = errorMessage(caught, 'No pudimos subir tu comprobante. Intenta nuevamente.')
    } finally {
      uploading.value = false
    }
  }

  return { uploading, uploadError, copied, choosingBank, transferStatus, canUpload, chooseBank, copy, onFile }
}
