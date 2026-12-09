import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listAlerts, markAlertsRead, type PanelAlert } from '@/services/alerts'
import { errorMessage } from '@/services/http'

const COUNTER = /^\(\d+\)\s*/

export const timeAgo = (value: string) => {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000)
  if (seconds < 60) return 'ahora'
  if (seconds < 3600) return `hace ${Math.round(seconds / 60)} min`
  if (seconds < 86400) return `hace ${Math.round(seconds / 3600)} h`
  return new Date(value).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })
}

/**
 * Alertas del panel: carga, refresco cada 20 s, contador en el título de la
 * pestaña y marcar como leídas.
 */
export function useAlertsFeed(onNavigate: () => void) {
  const router = useRouter()
  const alerts = ref<PanelAlert[]>([])
  const unread = ref(0)
  /** Ya llegó la primera respuesta: antes de eso el panel muestra esqueletos. */
  const loaded = ref(false)
  /** Mensaje del API si la primera carga falló (los refrescos en segundo plano no avisan). */
  const error = ref('')
  const baseTitle = document.title.replace(COUNTER, '')

  const label = computed(() => (unread.value > 99 ? '99+' : String(unread.value)))

  const refresh = async () => {
    try {
      const data = await listAlerts()
      alerts.value = data.alerts
      unread.value = data.unread
      error.value = ''
      loaded.value = true
      document.title = `${data.unread ? `(${data.unread}) ` : ''}${document.title.replace(COUNTER, '') || baseTitle}`
    } catch (caught) {
      // Sin red o sesión vencida: se reintenta en el siguiente ciclo.
      if (!loaded.value) error.value = errorMessage(caught, 'No pudimos cargar las alertas.')
    }
  }

  const retry = () => {
    error.value = ''
    void refresh()
  }

  const go = async (alert: PanelAlert) => {
    onNavigate()
    if (!alert.read) {
      alert.read = true
      unread.value = (await markAlertsRead([alert._id]).catch(() => ({ unread: unread.value - 1 }))).unread
    }
    if (alert.link) await router.push(alert.link)
  }

  const readAll = async () => {
    unread.value = (await markAlertsRead().catch(() => ({ unread: 0 }))).unread
    alerts.value = alerts.value.map((alert) => ({ ...alert, read: true }))
    document.title = document.title.replace(COUNTER, '')
  }

  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    void refresh()
    timer = setInterval(() => !document.hidden && refresh(), 20000)
  })
  onBeforeUnmount(() => clearInterval(timer))

  return { alerts, unread, loaded, error, label, retry, go, readAll }
}
