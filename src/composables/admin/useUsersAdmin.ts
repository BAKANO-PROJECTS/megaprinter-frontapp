import { computed, reactive, ref } from 'vue'
import { createUser, deleteUser, listUsers, type InternalUser } from '@/services/users'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'
import { useFlashNotice } from '@/composables/admin/useFlashNotice'

/** Accesos internos del panel: listar, crear y eliminar. */
export const useUsersAdmin = () => {
  const dialog = useDialogStore()
  const { notice, flash } = useFlashNotice()

  const users = ref<InternalUser[]>([])
  const loading = ref(true)
  const loaded = ref(false)
  const loadError = ref('')
  const saving = ref(false)
  const deletingId = ref('')
  const form = reactive({ name: '', email: '', password: '' })

  // Lo más reciente primero.
  const sortedUsers = computed(() => [...users.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))

  const fail = (title: string, caught: unknown, fallback: string) =>
    dialog.notify({ title, message: errorMessage(caught, fallback), tone: 'danger' })

  /** La primera carga muestra skeletons; los refrescos dejan la lista visible. */
  const load = async () => {
    loading.value = true
    loadError.value = ''
    try {
      users.value = await listUsers()
      loaded.value = true
    } catch (caught) {
      if (loaded.value) await fail('No pudimos cargar los accesos', caught, 'Intenta nuevamente en unos segundos.')
      else loadError.value = errorMessage(caught, 'Intenta nuevamente en unos segundos.')
    } finally {
      loading.value = false
    }
  }

  const create = async () => {
    saving.value = true
    try {
      const created = await createUser({ ...form, name: form.name.trim(), email: form.email.trim() })
      Object.assign(form, { name: '', email: '', password: '' })
      flash(`Acceso creado para ${created.email}.`)
      await load()
    } catch (caught) {
      await fail('No se pudo crear el acceso', caught, 'Revisa los datos e intenta de nuevo.')
    } finally {
      saving.value = false
    }
  }

  const remove = async (user: InternalUser) => {
    const confirmed = await dialog.confirm({
      title: '¿Eliminar este acceso?',
      message: 'La persona dejará de poder entrar al panel de inmediato.',
      detail: `${user.name} · ${user.email}`,
      confirmLabel: 'Eliminar acceso',
      tone: 'danger',
    })
    if (!confirmed) return

    deletingId.value = user.id
    try {
      await deleteUser(user.id)
      flash(`Acceso de ${user.email} eliminado.`)
      await load()
    } catch (caught) {
      await fail('No se pudo eliminar el acceso', caught, 'Intenta nuevamente en unos segundos.')
    } finally {
      deletingId.value = ''
    }
  }

  return { users, sortedUsers, loading, loaded, loadError, saving, deletingId, notice, form, load, create, remove }
}
