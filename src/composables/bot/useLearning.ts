import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  createLesson,
  deleteLesson,
  getLearning,
  runLearning,
  updateLesson,
  type ChatReview,
  type LearningRun,
  type Lesson,
  type LessonKind,
  type LessonStatus,
} from '@/services/learning'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'

/**
 * Datos y acciones del aprendizaje de Mila: revisiones en vivo, días revisados
 * y lecciones (aprobar, descartar, editar, eliminar y agregar a mano).
 */
export function useLearning() {
  const dialog = useDialogStore()

  const loading = ref(true)
  const loaded = ref(false)
  const loadError = ref('')
  const running = ref(false)
  const notice = ref('')
  const runs = ref<LearningRun[]>([])
  const reviews = ref<ChatReview[]>([])
  const lessons = ref<Lesson[]>([])
  const maxActive = ref(40)
  const tab = ref<LessonStatus>('pendiente')
  const editing = ref('')
  const draft = ref('')
  const newKind = ref<LessonKind>('frase')
  const newText = ref('')
  const adding = ref(false)

  const countOf = (status: LessonStatus) => lessons.value.filter((lesson) => lesson.status === status).length
  const visible = computed(() => lessons.value.filter((lesson) => lesson.status === tab.value))

  let noticeTimer: ReturnType<typeof setTimeout> | undefined
  const flash = (text: string) => {
    notice.value = text
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => (notice.value = ''), 5000)
  }
  onBeforeUnmount(() => clearTimeout(noticeTimer))

  const load = async () => {
    if (!loaded.value) loading.value = true
    loadError.value = ''
    try {
      const data = await getLearning()
      runs.value = data.runs
      reviews.value = data.reviews ?? []
      lessons.value = data.lessons
      maxActive.value = data.maxActive
      loaded.value = true
      if (!countOf('pendiente') && tab.value === 'pendiente') tab.value = 'activa'
    } catch (caught) {
      const message = errorMessage(caught, 'Intenta de nuevo.')
      // Sin datos en pantalla: estado de error con reintentar. Con datos: aviso.
      if (!loaded.value) loadError.value = message
      else await dialog.notify({ title: 'No pudimos cargar el aprendizaje', message, tone: 'danger' })
    } finally {
      loading.value = false
    }
  }

  const runNow = async () => {
    running.value = true
    try {
      const result = await runLearning()
      await load()
      flash(`Listo: ${result.added?.length ?? 0} lecciones nuevas de los chats del ${result.date}.`)
      if (countOf('pendiente')) tab.value = 'pendiente'
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo revisar', message: errorMessage(caught, 'Intenta de nuevo en un rato.'), tone: 'danger' })
    } finally {
      running.value = false
    }
  }

  const replace = (updated: Lesson) => {
    lessons.value = lessons.value.map((lesson) => (lesson._id === updated._id ? updated : lesson))
  }

  const setStatus = async (lesson: Lesson, status: LessonStatus) => {
    try {
      replace(await updateLesson(lesson._id, { status }))
      flash(
        status === 'activa'
          ? 'Lección activa: Mila la usa desde ahora.'
          : status === 'descartada'
            ? 'Lección descartada: no se volverá a proponer.'
            : 'Lección en revisión.',
      )
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo cambiar', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
    }
  }

  const startEdit = (lesson: Lesson) => {
    editing.value = lesson._id
    draft.value = lesson.text
  }

  const saveEdit = async (lesson: Lesson) => {
    try {
      replace(await updateLesson(lesson._id, { text: draft.value }))
      editing.value = ''
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo guardar', message: errorMessage(caught, 'Revisa el texto.'), tone: 'danger' })
    }
  }

  const remove = async (lesson: Lesson) => {
    const confirmed = await dialog.confirm({
      title: '¿Eliminar esta lección?',
      message: 'Si la eliminas, la revisión diaria podría volver a proponerla. Para que no vuelva, mejor descártala.',
      detail: lesson.text,
      confirmLabel: 'Eliminar',
      tone: 'danger',
      icon: 'fa-solid fa-trash-can',
    })
    if (!confirmed) return
    try {
      await deleteLesson(lesson._id)
      lessons.value = lessons.value.filter((item) => item._id !== lesson._id)
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo eliminar', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
    }
  }

  const add = async () => {
    if (newText.value.trim().length < 10) {
      await dialog.notify({ title: 'Falta la lección', message: 'Escribe qué debe aprender Mila (mínimo 10 caracteres).', tone: 'warning' })
      return
    }
    adding.value = true
    try {
      lessons.value = [await createLesson({ kind: newKind.value, text: newText.value }), ...lessons.value]
      newText.value = ''
      tab.value = 'activa'
      flash('Lección agregada: Mila la usa desde ahora.')
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo agregar', message: errorMessage(caught, 'Revisa el texto.'), tone: 'danger' })
    } finally {
      adding.value = false
    }
  }

  onMounted(load)

  return {
    loading,
    loadError,
    running,
    notice,
    runs,
    reviews,
    lessons,
    maxActive,
    tab,
    editing,
    draft,
    newKind,
    newText,
    adding,
    visible,
    countOf,
    flash,
    load,
    runNow,
    setStatus,
    startEdit,
    saveEdit,
    remove,
    add,
  }
}
