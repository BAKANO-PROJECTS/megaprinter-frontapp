import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'
import { getAttentionReport, getCrmHealth, sendAttentionReport, type AttentionReport, type CrmHealth } from '@/services/reports'

// Hoy en Ecuador (UTC-5 fijo).
export const ecuadorDate = (daysAgo = 0) => new Date(Date.now() - 5 * 3600000 - daysAgo * 86400000).toISOString().slice(0, 10)

/**
 * Reporte de atención por WhatsApp de un día (sincronizado con ?date=),
 * estado del CRM y envío del resumen por correo.
 */
export function useAttentionReport() {
  const route = useRoute()
  const router = useRouter()
  const dialog = useDialogStore()

  const date = ref(typeof route.query.date === 'string' ? route.query.date : ecuadorDate())
  const report = ref<AttentionReport | null>(null)
  const crm = ref<CrmHealth | null>(null)
  const loading = ref(true)
  const loadError = ref('')
  const sending = ref(false)

  const load = async () => {
    loading.value = true
    loadError.value = ''
    try {
      report.value = await getAttentionReport(date.value)
    } catch (caught) {
      loadError.value = errorMessage(caught, 'No pudimos cargar el reporte.')
    } finally {
      loading.value = false
    }
  }

  const shift = (days: number) => {
    const value = new Date(`${date.value}T12:00:00Z`)
    value.setUTCDate(value.getUTCDate() + days)
    date.value = value.toISOString().slice(0, 10)
  }

  const isToday = computed(() => date.value === ecuadorDate())
  const dayLabel = computed(() => {
    const text = new Date(`${date.value}T12:00:00Z`).toLocaleDateString('es-EC', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    })
    return text.charAt(0).toUpperCase() + text.slice(1)
  })

  // Skeleton en la primera carga y al cambiar de día (los datos visibles serían de otro día).
  const showSkeleton = computed(() => loading.value && (!report.value || report.value.date !== date.value))

  const send = async () => {
    sending.value = true
    try {
      await sendAttentionReport(date.value)
      await dialog.notify({ title: 'Resumen enviado', message: 'Llegó a Marilexi, Selena, Johnny y al equipo.', tone: 'success' })
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo enviar', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
    } finally {
      sending.value = false
    }
  }

  watch(date, (value) => {
    router.replace({ query: { ...route.query, date: value } })
    load()
  })

  onMounted(async () => {
    await load()
    getCrmHealth()
      .then((health) => (crm.value = health))
      .catch(() => (crm.value = null))
  })

  return { date, report, crm, loading, loadError, sending, isToday, dayLabel, showSkeleton, load, shift, send }
}
