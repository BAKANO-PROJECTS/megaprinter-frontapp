import { computed, ref } from 'vue'
import { getPaymentSettings, savePaymentSettings, type BankAccount, type KnownBank, type PaymentSettings } from '@/services/settings'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'
import { useFlashNotice } from '@/composables/admin/useFlashNotice'

/**
 * Estado y acciones de las cuentas para transferencias. Encendido, la web y el
 * bot ofrecen transferir; el bot pregunta a qué banco y solo envía esa cuenta.
 */
export const usePaymentSettings = () => {
  const dialog = useDialogStore()
  const { notice, flash } = useFlashNotice()

  const loading = ref(true)
  const loadError = ref('')
  const saving = ref(false)
  const enabled = ref(false)
  const accounts = ref<BankAccount[]>([])
  const knownBanks = ref<KnownBank[]>([])
  const updatedBy = ref('')
  const updatedAt = ref<string | null>(null)

  const activeAccounts = computed(() => accounts.value.filter((account) => account.active))

  const apply = (data: PaymentSettings) => {
    enabled.value = data.transfer.enabled
    accounts.value = data.transfer.accounts
    knownBanks.value = data.knownBanks
    updatedBy.value = data.updatedBy
    updatedAt.value = data.updatedAt
  }

  const load = async () => {
    loading.value = true
    loadError.value = ''
    try {
      apply(await getPaymentSettings())
    } catch (caught) {
      loadError.value = errorMessage(caught, 'No pudimos cargar la configuración. Intenta de nuevo.')
    } finally {
      loading.value = false
    }
  }

  /** Guarda todo (interruptor + cuentas). Devuelve false si el backend lo rechaza. */
  const persist = async (next: { enabled: boolean; accounts: BankAccount[] }, successText: string) => {
    saving.value = true
    try {
      apply(await savePaymentSettings(next))
      flash(successText)
      return true
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo guardar', message: errorMessage(caught, 'Revisa los datos.'), tone: 'danger' })
      return false
    } finally {
      saving.value = false
    }
  }

  const toggleEnabled = async () => {
    const turningOn = !enabled.value
    const count = activeAccounts.value.length
    if (turningOn && !count) {
      await dialog.notify({ title: 'Agrega una cuenta primero', message: 'Necesitas al menos una cuenta activa para aceptar transferencias.', tone: 'warning' })
      return
    }
    const confirmed = await dialog.confirm({
      title: turningOn ? '¿Activar transferencias?' : '¿Desactivar transferencias?',
      message: turningOn
        ? `La web y el bot ofrecerán transferir a ${count === 1 ? 'esta cuenta' : `estas ${count} cuentas`}. El bot pregunta el banco y solo envía la cuenta elegida.`
        : 'Los clientes nuevos ya no verán la opción. Los pedidos por transferencia que ya existen siguen pudiendo pagar.',
      detail: turningOn ? activeAccounts.value.map((account) => account.bank).join(' · ') : undefined,
      confirmLabel: turningOn ? 'Activar' : 'Desactivar',
      tone: turningOn ? 'success' : 'warning',
      icon: 'fa-solid fa-building-columns',
    })
    if (!confirmed) return
    await persist({ enabled: turningOn, accounts: accounts.value }, turningOn ? 'Transferencias activadas en la web y el bot.' : 'Transferencias desactivadas.')
  }

  const toggleAccount = async (index: number) => {
    const target = accounts.value[index]
    if (!target) return
    const next = accounts.value.map((account, position) => (position === index ? { ...account, active: !account.active } : account))
    const stillActive = next.some((account) => account.active)
    // Si se apaga la ultima cuenta activa, se apagan tambien las transferencias.
    await persist(
      { enabled: enabled.value && stillActive, accounts: next },
      target.active ? `${target.bank} pausada: el bot ya no la ofrece.` : `${target.bank} activada.`,
    )
  }

  const removeAccount = async (index: number) => {
    const account = accounts.value[index]
    if (!account) return
    const confirmed = await dialog.confirm({
      title: '¿Eliminar esta cuenta?',
      message: 'Los pedidos que ya la eligieron conservan sus datos para pagar.',
      detail: `${account.bank} · ${account.accountNumber}`,
      confirmLabel: 'Eliminar',
      tone: 'danger',
    })
    if (!confirmed) return
    const next = accounts.value.filter((_, position) => position !== index)
    await persist({ enabled: enabled.value && next.some((item) => item.active), accounts: next }, `Cuenta de ${account.bank} eliminada.`)
  }

  /** Agrega (index null) o reemplaza la cuenta. Devuelve true si se guardó. */
  const saveAccount = (account: BankAccount, index: number | null) => {
    const next = index === null ? [...accounts.value, account] : accounts.value.map((item, position) => (position === index ? account : item))
    return persist({ enabled: enabled.value, accounts: next }, index === null ? `Cuenta de ${account.bank} agregada.` : 'Cuenta actualizada.')
  }

  return {
    loading,
    loadError,
    saving,
    notice,
    enabled,
    accounts,
    knownBanks,
    updatedBy,
    updatedAt,
    activeAccounts,
    load,
    toggleEnabled,
    toggleAccount,
    removeAccount,
    saveAccount,
  }
}
