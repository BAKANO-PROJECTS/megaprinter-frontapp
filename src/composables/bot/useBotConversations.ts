import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  getBotConversation,
  getBotStats,
  listBotConversations,
  resetBotConversation,
  type BotConversation,
  type BotConversationSummary,
  type BotStats,
} from '@/services/bot'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'
import { ROUTE_META } from '@/components/admin/bot/botLabels'

export type BotFilter = 'all' | 'human' | 'cart' | 'ordered' | 'error'

export const BOT_FILTERS: ReadonlyArray<{ value: BotFilter; label: string; icon?: string }> = [
  { value: 'all', label: 'Todas' },
  { value: 'human', label: 'Con asesor', icon: 'fa-solid fa-hand' },
  { value: 'cart', label: 'Con carrito', icon: 'fa-solid fa-cart-shopping' },
  { value: 'ordered', label: 'Con pedido', icon: 'fa-solid fa-circle-check' },
  { value: 'error', label: 'Con error', icon: 'fa-solid fa-triangle-exclamation' },
]

const LIVE_MS = 8000

/**
 * Estado del panel del bot: lista en vivo, conversación abierta (sincronizada
 * con ?phone= en la URL), filtros, búsqueda y reinicio de una conversación.
 */
export function useBotConversations() {
  const route = useRoute()
  const router = useRouter()
  const dialog = useDialogStore()

  const stats = ref<BotStats | null>(null)
  const conversations = ref<BotConversationSummary[]>([])
  const selectedPhone = ref('')
  const detail = ref<BotConversation | null>(null)
  const loadingList = ref(true)
  const loadingDetail = ref(false)
  const detailError = ref('')
  const listError = ref('')
  const search = ref('')
  const live = ref(true)
  const lastSync = ref<Date | null>(null)
  const filter = ref<BotFilter>('all')

  // Lo más reciente arriba.
  const visible = computed(() =>
    conversations.value
      .filter((item) => {
        if (filter.value === 'human') return item.withHuman
        if (filter.value === 'cart') return item.cartCount > 0 && !item.orderNumber
        if (filter.value === 'ordered') return Boolean(item.orderNumber)
        if (filter.value === 'error') return item.lastError
        return true
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  )

  const filtered = computed(() => filter.value !== 'all' || Boolean(search.value.trim()))

  const topRoutes = computed(() =>
    Object.entries(stats.value?.routes ?? {})
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        key,
        count,
        label: ROUTE_META[key]?.label ?? key,
        icon: ROUTE_META[key]?.icon ?? 'fa-solid fa-circle-dot',
      })),
  )

  const syncLabel = computed(() =>
    lastSync.value
      ? lastSync.value.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : '—',
  )

  async function loadList(quiet = false) {
    if (!quiet) loadingList.value = true
    try {
      const [list, metrics] = await Promise.all([listBotConversations(search.value.trim()), getBotStats()])
      conversations.value = list
      stats.value = metrics
      listError.value = ''
      lastSync.value = new Date()
    } catch (caught) {
      listError.value = errorMessage(caught, 'No pudimos cargar las conversaciones.')
    } finally {
      loadingList.value = false
    }
  }

  async function loadDetail(quiet = false) {
    if (!selectedPhone.value) return
    if (!quiet) {
      loadingDetail.value = true
      detail.value = null
    }
    try {
      detail.value = await getBotConversation(selectedPhone.value)
      detailError.value = ''
    } catch (caught) {
      if (!quiet) detailError.value = errorMessage(caught, 'No pudimos cargar la conversación.')
    } finally {
      loadingDetail.value = false
    }
  }

  const select = (phone: string) => {
    selectedPhone.value = phone
    router.replace({ query: { ...route.query, phone } })
    void loadDetail()
  }

  const back = () => {
    selectedPhone.value = ''
    detail.value = null
    const { phone: _phone, ...query } = route.query
    router.replace({ query })
  }

  const clearFilters = () => {
    filter.value = 'all'
    search.value = ''
  }

  const reset = async (phone: string) => {
    const confirmed = await dialog.confirm({
      title: '¿Reiniciar esta conversación?',
      message: 'Se borran el carrito, los datos y el paso en el que va el cliente. Los pedidos ya creados no se tocan.',
      detail: phone,
      confirmLabel: 'Reiniciar',
      tone: 'danger',
      icon: 'fa-solid fa-rotate-left',
    })
    if (!confirmed) return
    try {
      await resetBotConversation(phone)
      back()
      await loadList(true)
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo reiniciar', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
    }
  }

  // En vivo: refresca la lista y la conversación abierta. Se pausa con la pestaña oculta.
  let timer: ReturnType<typeof setInterval> | undefined
  const tick = () => {
    if (!live.value || document.hidden) return
    void loadList(true)
    void loadDetail(true)
  }
  watch(live, (value) => value && tick())

  let searchTimer: ReturnType<typeof setTimeout> | undefined
  watch(search, () => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => loadList(), 350)
  })

  onMounted(() => {
    if (typeof route.query.phone === 'string' && route.query.phone) select(route.query.phone)
    void loadList()
    timer = setInterval(tick, LIVE_MS)
  })
  onBeforeUnmount(() => {
    clearInterval(timer)
    clearTimeout(searchTimer)
  })

  return {
    stats,
    conversations,
    visible,
    filtered,
    topRoutes,
    selectedPhone,
    detail,
    loadingList,
    loadingDetail,
    detailError,
    listError,
    search,
    live,
    syncLabel,
    filter,
    loadList,
    loadDetail,
    select,
    back,
    reset,
    clearFilters,
  }
}
