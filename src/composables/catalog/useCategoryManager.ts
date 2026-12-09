import { computed, nextTick, ref, type Ref } from 'vue'
import {
  createCategory,
  deleteCategory,
  updateCategory,
  type CatalogItem,
  type Category,
} from '@/services/catalog'
import { errorMessage } from '@/services/http'
import { categoryIcon, sortCategories } from '@/config/categories'
import { useDialogStore } from '@/stores/dialog'

/**
 * Crear, renombrar y eliminar categorías del catálogo. `onChanged` avisa al
 * padre para que recargue la lista tras cada cambio.
 */
export function useCategoryManager(
  categories: Ref<Category[]>,
  items: Ref<CatalogItem[]>,
  onChanged: () => void,
) {
  const dialog = useDialogStore()

  const newName = ref('')
  const creating = ref(false)
  const renamingId = ref('')
  const renameValue = ref('')
  const busyId = ref('')
  const renameInput = ref<HTMLInputElement | null>(null)

  const counts = computed(() => {
    const map = new Map<string, number>()
    for (const item of items.value) {
      const id = item.category?._id ?? ''
      map.set(id, (map.get(id) ?? 0) + 1)
    }
    return map
  })

  const rows = computed(() =>
    sortCategories(categories.value).map((category) => ({
      ...category,
      icon: categoryIcon(category.slug),
      count: counts.value.get(category._id) ?? 0,
    })),
  )

  const fail = (caught: unknown, fallback: string) =>
    dialog.notify({ title: 'No se pudo completar', message: errorMessage(caught, fallback), tone: 'danger' })

  const create = async () => {
    const name = newName.value.trim()
    if (!name) return
    creating.value = true
    try {
      await createCategory(name)
      newName.value = ''
      onChanged()
    } catch (caught) {
      await fail(caught, 'No se pudo crear la categoría.')
    } finally {
      creating.value = false
    }
  }

  const startRename = async (category: Category) => {
    renamingId.value = category._id
    renameValue.value = category.name
    await nextTick()
    renameInput.value?.focus()
    renameInput.value?.select()
  }

  const cancelRename = () => {
    renamingId.value = ''
    renameValue.value = ''
  }

  const saveRename = async (category: Category) => {
    const name = renameValue.value.trim()
    if (!name || name === category.name) {
      cancelRename()
      return
    }
    busyId.value = category._id
    try {
      await updateCategory(category._id, name)
      cancelRename()
      onChanged()
    } catch (caught) {
      await fail(caught, 'No se pudo renombrar la categoría.')
    } finally {
      busyId.value = ''
    }
  }

  const remove = async (category: Category & { count: number }) => {
    if (category.count > 0) {
      await dialog.notify({
        title: 'La categoría tiene productos',
        message: `Mueve o elimina las ${category.count} publicaciones asociadas antes de borrar "${category.name}".`,
        tone: 'warning',
      })
      return
    }
    const confirmed = await dialog.confirm({
      title: '¿Eliminar esta categoría?',
      message: 'Esta acción no se puede deshacer.',
      detail: category.name,
      confirmLabel: 'Eliminar',
      tone: 'danger',
    })
    if (!confirmed) return
    busyId.value = category._id
    try {
      await deleteCategory(category._id)
      onChanged()
    } catch (caught) {
      await fail(caught, 'No se pudo eliminar la categoría.')
    } finally {
      busyId.value = ''
    }
  }

  /** Ref por función: dentro del v-for un `ref="…"` de texto se vuelve un arreglo. */
  const setRenameInput = (el: unknown) => {
    renameInput.value = (el as HTMLInputElement | null) ?? null
  }

  return { newName, creating, renamingId, renameValue, busyId, rows, create, startRename, cancelRename, saveRename, remove, setRenameInput }
}
