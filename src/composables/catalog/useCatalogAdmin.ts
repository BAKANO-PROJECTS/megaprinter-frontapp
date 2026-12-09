import { onMounted, ref } from 'vue'
import {
  createCatalogItem,
  deleteCatalogItem,
  getCatalog,
  getCategories,
  importOffersCatalog,
  updateCatalogItem,
  type CatalogItem,
  type CatalogPayload,
  type Category,
} from '@/services/catalog'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'

export type EditorMode = 'create' | 'edit' | 'duplicate'

/**
 * Estado de la gestión de catálogo: carga de publicaciones y categorías,
 * editor (crear, editar, duplicar), publicar u ocultar, eliminar y la
 * sincronización de ofertas base.
 */
export function useCatalogAdmin() {
  const dialog = useDialogStore()

  const categories = ref<Category[]>([])
  const items = ref<CatalogItem[]>([])

  const loading = ref(true)
  /** Mensaje del API cuando la carga falla y no hay datos que mostrar. */
  const error = ref('')
  const saving = ref(false)
  const importing = ref(false)
  const busyId = ref('')
  const notice = ref('')

  const editorOpen = ref(false)
  const editorMode = ref<EditorMode>('create')
  const editorSource = ref<CatalogItem | null>(null)
  const categoriesOpen = ref(false)

  const fail = (caught: unknown, fallback: string) =>
    dialog.notify({ title: 'No se pudo completar', message: errorMessage(caught, fallback), tone: 'danger' })

  const load = async () => {
    loading.value = true
    try {
      ;[categories.value, items.value] = await Promise.all([getCategories(), getCatalog(undefined, true)])
      error.value = ''
    } catch (caught) {
      // Sin datos en pantalla el error va en el inventario; con datos, como aviso.
      if (!items.value.length) error.value = errorMessage(caught, 'No pudimos cargar el catálogo.')
      else await fail(caught, 'No pudimos cargar el catálogo.')
    } finally {
      loading.value = false
    }
  }

  const openEditor = (mode: EditorMode, source: CatalogItem | null = null) => {
    editorMode.value = mode
    editorSource.value = source
    editorOpen.value = true
  }

  const save = async (payload: CatalogPayload) => {
    saving.value = true
    try {
      if (editorMode.value === 'edit' && editorSource.value) {
        await updateCatalogItem(editorSource.value._id, payload)
        notice.value = `"${payload.name}" se actualizó correctamente.`
      } else {
        await createCatalogItem(payload)
        notice.value = payload.active
          ? `"${payload.name}" ya está publicado en el sitio.`
          : `"${payload.name}" se guardó como borrador.`
      }
      editorOpen.value = false
      await load()
    } catch (caught) {
      await fail(caught, 'No se pudo guardar la publicación.')
    } finally {
      saving.value = false
    }
  }

  /** Marca la fila como ocupada mientras corre la acción y recarga al terminar. */
  const withBusy = async (item: CatalogItem, action: () => Promise<void>, fallback: string) => {
    busyId.value = item._id
    try {
      await action()
      await load()
    } catch (caught) {
      await fail(caught, fallback)
    } finally {
      busyId.value = ''
    }
  }

  const toggleActive = async (item: CatalogItem) => {
    const publishing = !item.active
    const confirmed = await dialog.confirm({
      title: publishing ? '¿Publicar en el sitio?' : '¿Ocultar del sitio?',
      message: publishing
        ? 'Los clientes podrán ver y comprar esta publicación de inmediato.'
        : 'La publicación dejará de verse en la tienda, pero se conserva en el panel como borrador.',
      detail: item.name,
      confirmLabel: publishing ? 'Publicar' : 'Despublicar',
      tone: publishing ? 'success' : 'warning',
    })
    if (!confirmed) return
    await withBusy(
      item,
      async () => {
        await updateCatalogItem(item._id, { active: publishing } as CatalogPayload)
        notice.value = publishing ? `"${item.name}" ya está visible en la tienda.` : `"${item.name}" pasó a borrador.`
      },
      'No se pudo cambiar el estado de la publicación.',
    )
  }

  const removeItem = async (item: CatalogItem) => {
    const confirmed = await dialog.confirm({
      title: '¿Eliminar esta publicación?',
      message: 'Desaparecerá del sitio y del panel. Esta acción no se puede deshacer.',
      detail: item.name,
      confirmLabel: 'Eliminar',
      tone: 'danger',
    })
    if (!confirmed) return
    await withBusy(
      item,
      async () => {
        await deleteCatalogItem(item._id)
        notice.value = `"${item.name}" se eliminó.`
      },
      'No se pudo eliminar la publicación.',
    )
  }

  const loadOffers = async () => {
    const confirmed = await dialog.confirm({
      title: 'Cargar ofertas base',
      message:
        'Se sincronizará el catálogo de ofertas (laptops, monitores, impresoras y cámaras). Las publicaciones con el mismo nombre se actualizarán con el precio, la foto y la ficha del catálogo base.',
      confirmLabel: 'Sincronizar',
      icon: 'fa-solid fa-file-arrow-up',
    })
    if (!confirmed) return
    importing.value = true
    try {
      const { imported, created, updated } = await importOffersCatalog()
      notice.value = `${imported} ofertas sincronizadas: ${created} nuevas y ${updated} actualizadas.`
      await load()
    } catch (caught) {
      await fail(caught, 'No se pudieron cargar las ofertas.')
    } finally {
      importing.value = false
    }
  }

  onMounted(load)

  return {
    categories,
    items,
    loading,
    error,
    saving,
    importing,
    busyId,
    notice,
    editorOpen,
    editorMode,
    editorSource,
    categoriesOpen,
    load,
    openEditor,
    save,
    toggleActive,
    removeItem,
    loadOffers,
  }
}
