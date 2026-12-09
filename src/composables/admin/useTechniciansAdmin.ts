import { computed, reactive, ref } from 'vue'
import { createTechnician, formatPhone, listTechnicians, resetTechnicianPassword, updateTechnician } from '@/services/technicians'
import type { InternalUser } from '@/services/users'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'
import { useFlashNotice } from '@/composables/admin/useFlashNotice'
import { accessLines } from '@/components/admin/technicians/technicianHelpers'

/**
 * Técnicos del servicio técnico. Entran al panel con su WhatsApp, cédula o
 * correo (cualquiera de los que tengan) y solo ven el tablero de tickets.
 * Desactivar corta el acceso al instante sin perder su historial.
 */
export const useTechniciansAdmin = () => {
  const dialog = useDialogStore()
  const { notice, flash } = useFlashNotice(5000)

  const technicians = ref<InternalUser[]>([])
  const loading = ref(true)
  const loaded = ref(false)
  const loadError = ref('')
  const saving = ref(false)
  const togglingId = ref('')
  const form = reactive({ name: '', phone: '', cedula: '', email: '', password: '' })

  const editing = ref<InternalUser | null>(null)
  const editForm = reactive({ name: '', phone: '', cedula: '', email: '' })
  const newPassword = ref('')

  const activeCount = computed(() => technicians.value.filter((tech) => tech.active).length)

  const fail = (title: string, caught: unknown, fallback: string) =>
    dialog.notify({ title, message: errorMessage(caught, fallback), tone: 'danger' })

  /** La primera carga muestra skeletons; los refrescos dejan la lista visible. */
  const load = async () => {
    loading.value = true
    loadError.value = ''
    try {
      technicians.value = await listTechnicians()
      loaded.value = true
    } catch (caught) {
      if (loaded.value) await fail('No pudimos cargar los técnicos', caught, 'Intenta nuevamente en unos segundos.')
      else loadError.value = errorMessage(caught, 'Intenta nuevamente en unos segundos.')
    } finally {
      loading.value = false
    }
  }

  const create = async () => {
    if (!form.phone.trim() && !form.cedula.trim() && !form.email.trim()) {
      await dialog.notify({
        title: 'Falta un dato de acceso',
        message: 'Agrega WhatsApp, cédula o correo: con cualquiera de ellos entra el técnico.',
        tone: 'warning',
      })
      return
    }
    saving.value = true
    try {
      const password = form.password
      const created = await createTechnician({
        name: form.name.trim(),
        phone: form.phone.trim(),
        cedula: form.cedula.trim(),
        email: form.email.trim(),
        password,
      })
      Object.assign(form, { name: '', phone: '', cedula: '', email: '', password: '' })
      await load()
      const lines = accessLines(created)
      await dialog.notify({
        title: `${created.name} ya puede entrar`,
        message: `En megaprinter.ec/login, con su ${lines.length > 1 ? 'WhatsApp, cédula o correo' : 'dato de acceso'} y esta contraseña. Compártela por un canal seguro.`,
        detail: `${lines.map((line) => line.text).join(' · ')}  ·  ${password}`,
        tone: 'success',
        icon: 'fa-solid fa-user-check',
      })
    } catch (caught) {
      await fail('No se pudo crear el técnico', caught, 'Revisa los datos e intenta de nuevo.')
    } finally {
      saving.value = false
    }
  }

  const toggleActive = async (tech: InternalUser) => {
    if (tech.active) {
      const confirmed = await dialog.confirm({
        title: '¿Desactivar este técnico?',
        message: 'Dejará de poder entrar al panel de inmediato. Sus tickets e historial se conservan.',
        detail: tech.name,
        confirmLabel: 'Desactivar',
        tone: 'danger',
      })
      if (!confirmed) return
    }
    togglingId.value = tech.id
    try {
      await updateTechnician(tech.id, { active: !tech.active })
      flash(tech.active ? `${tech.name} quedó desactivado.` : `${tech.name} puede volver a entrar.`)
      await load()
    } catch (caught) {
      await fail('No se pudo cambiar el acceso', caught, 'Intenta nuevamente en unos segundos.')
    } finally {
      togglingId.value = ''
    }
  }

  const openEdit = (tech: InternalUser) => {
    editing.value = tech
    Object.assign(editForm, { name: tech.name, phone: formatPhone(tech.phone), cedula: tech.cedula, email: tech.email })
    newPassword.value = ''
  }

  const saveEdit = async () => {
    if (!editing.value) return
    saving.value = true
    try {
      const updated = await updateTechnician(editing.value.id, {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        cedula: editForm.cedula.trim(),
        email: editForm.email.trim(),
      })
      flash(`Datos de ${updated.name} actualizados.`)
      editing.value = null
      await load()
    } catch (caught) {
      await fail('No se pudo guardar', caught, 'Revisa los datos e intenta de nuevo.')
    } finally {
      saving.value = false
    }
  }

  const savePassword = async () => {
    if (!editing.value) return
    saving.value = true
    try {
      const password = newPassword.value
      await resetTechnicianPassword(editing.value.id, password)
      newPassword.value = ''
      await dialog.notify({
        title: 'Contraseña cambiada',
        message: `Compártela con ${editing.value.name} por un canal seguro.`,
        detail: password,
        tone: 'success',
        icon: 'fa-solid fa-key',
      })
    } catch (caught) {
      await fail('No se pudo cambiar la contraseña', caught, 'Intenta de nuevo.')
    } finally {
      saving.value = false
    }
  }

  return {
    technicians,
    loading,
    loaded,
    loadError,
    saving,
    togglingId,
    notice,
    form,
    editing,
    editForm,
    newPassword,
    activeCount,
    load,
    create,
    toggleActive,
    openEdit,
    saveEdit,
    savePassword,
  }
}
