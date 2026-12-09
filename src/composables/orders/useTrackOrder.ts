import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { trackOrderByToken, trackOrders, type TrackedOrder } from '@/services/orders'
import { errorMessage } from '@/services/http'

/**
 * Seguimiento del pedido: búsqueda por código o correo y apertura directa por
 * token (/pedido/:token), que es como llega el cliente desde el correo.
 */
export function useTrackOrder() {
  const route = useRoute()
  const router = useRouter()

  const query = ref('')
  // Si llega con token, arranca «buscando» para pintar el skeleton desde el primer frame.
  const searching = ref(typeof route.params.token === 'string' && !!route.params.token)
  const error = ref('')
  // Error al abrir un pedido por su enlace (se muestra con «Reintentar»).
  const openError = ref('')
  const results = ref<TrackedOrder[] | null>(null)
  const order = ref<TrackedOrder | null>(null)

  const routeToken = computed(() => (typeof route.params.token === 'string' ? route.params.token : ''))
  // Abriendo por enlace y todavía sin pedido: la vista muestra el skeleton.
  const opening = computed(() => searching.value && !order.value && !!routeToken.value)

  const open = async (token: string) => {
    searching.value = true
    error.value = ''
    openError.value = ''
    try {
      order.value = await trackOrderByToken(token)
    } catch (caught) {
      order.value = null
      openError.value = errorMessage(caught, 'No encontramos este pedido.')
    } finally {
      searching.value = false
    }
  }

  const retry = () => {
    if (routeToken.value) void open(routeToken.value)
  }

  const search = async () => {
    const value = query.value.trim()
    if (!value) return
    searching.value = true
    error.value = ''
    order.value = null
    try {
      const found = await trackOrders(value)
      results.value = found
      const only = found.length === 1 ? found[0] : null
      if (only) await router.push({ name: 'TrackOrder', params: { token: only.token } })
      else if (!found.length) error.value = 'No encontramos pedidos con ese código o correo. Revisa que esté bien escrito.'
    } catch (caught) {
      error.value = errorMessage(caught, 'No pudimos buscar tu pedido.')
    } finally {
      searching.value = false
    }
  }

  const backToSearch = () => router.push({ name: 'TrackOrder' })

  watch(routeToken, (token) => {
    if (token) void open(token)
    else {
      order.value = null
      openError.value = ''
    }
  })

  onMounted(() => {
    if (routeToken.value) void open(routeToken.value)
  })

  return { query, searching, error, openError, results, order, opening, routeToken, search, retry, backToSearch }
}
