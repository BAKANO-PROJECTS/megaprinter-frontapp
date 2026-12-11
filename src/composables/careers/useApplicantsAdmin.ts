import { ref, watch } from 'vue'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'
import {
  getApplicationCvUrl,
  listApplications,
  updateApplicationStatus,
  type ApplicationStatus,
  type JobApplication,
} from '@/services/careers'

/** Postulantes del panel: lista, filtros, detalle, estado y CV. */
export function useApplicantsAdmin() {
  const dialog = useDialogStore()
  const items = ref<JobApplication[]>([])
  const counts = ref<Partial<Record<ApplicationStatus, number>>>({})
  const status = ref<ApplicationStatus | ''>('')
  const search = ref('')
  const loading = ref(true)
  const loaded = ref(false)
  const loadError = ref('')
  const selected = ref<JobApplication | null>(null)
  const savingStatus = ref(false)
  const openingCv = ref(false)

  const load = async () => {
    loading.value = true
    loadError.value = ''
    try {
      const data = await listApplications({ status: status.value || undefined, search: search.value.trim() || undefined })
      items.value = data.items
      counts.value = data.counts
      loaded.value = true
    } catch (caught) {
      loadError.value = errorMessage(caught, 'Intenta nuevamente en unos segundos.')
    } finally {
      loading.value = false
    }
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(status, load)
  watch(search, () => {
    clearTimeout(timer)
    timer = setTimeout(load, 350)
  })

  const setStatus = async (app: JobApplication, next: ApplicationStatus) => {
    if (app.status === next) return
    const previous = app.status
    savingStatus.value = true
    try {
      await updateApplicationStatus(app.id, next)
      app.status = next
      counts.value = { ...counts.value, [previous]: Math.max(0, (counts.value[previous] || 1) - 1), [next]: (counts.value[next] || 0) + 1 }
    } catch (caught) {
      await dialog.notify({ title: 'No pudimos cambiar el estado', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
    } finally {
      savingStatus.value = false
    }
  }

  /** Abrir un postulante nuevo lo marca como revisado. */
  const open = (app: JobApplication) => {
    selected.value = app
    if (app.status === 'nuevo') setStatus(app, 'revisado')
  }

  const openCv = async (app: JobApplication) => {
    // La pestaña se abre antes del await para que el navegador no la bloquee.
    const tab = window.open('', '_blank')
    openingCv.value = true
    try {
      const url = await getApplicationCvUrl(app.id)
      if (tab) tab.location.href = url
      else window.location.href = url
    } catch (caught) {
      tab?.close()
      await dialog.notify({ title: 'No pudimos abrir el CV', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
    } finally {
      openingCv.value = false
    }
  }

  return { items, counts, status, search, loading, loaded, loadError, selected, savingStatus, openingCv, load, open, setStatus, openCv }
}
