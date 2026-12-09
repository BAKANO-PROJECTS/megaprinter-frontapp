import { computed, ref } from 'vue'
import { getStoreSettings, saveStoreSettings, type Branch, type StoreSettings } from '@/services/store'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'
import { useFlashNotice } from '@/composables/admin/useFlashNotice'

/**
 * Sucursales: dirección, link de Maps y horarios. El bot de WhatsApp y el
 * footer de la web leen estos datos, así que un cambio aquí se ve en ambos.
 */

export const isMapsUrl = (value: string) => /^https?:\/\/\S+$/i.test(value.trim())

const clone = (list: Branch[]): Branch[] =>
  list.map((branch) => ({ ...branch, hours: (branch.hours ?? []).map((slot) => ({ ...slot })) }))

export const useStoreSettings = () => {
  const dialog = useDialogStore()
  const { notice, flash } = useFlashNotice()

  const loading = ref(true)
  const loadError = ref('')
  const saving = ref(false)
  const city = ref('')
  const branches = ref<Branch[]>([])
  const updatedBy = ref('')
  const updatedAt = ref<string | null>(null)

  const activeBranches = computed(() => branches.value.filter((branch) => branch.active))

  const apply = (data: StoreSettings) => {
    city.value = data.city ?? ''
    branches.value = clone(data.branches ?? [])
    updatedBy.value = data.updatedBy ?? ''
    updatedAt.value = data.updatedAt ?? null
  }

  const load = async () => {
    loading.value = true
    loadError.value = ''
    try {
      apply(await getStoreSettings())
    } catch (caught) {
      loadError.value = errorMessage(caught, 'No pudimos cargar las sucursales. Intenta de nuevo.')
    } finally {
      loading.value = false
    }
  }

  const addBranch = () => {
    branches.value.push({
      name: `Sucursal ${branches.value.length + 1}`,
      address: '',
      mapsUrl: '',
      hours: [{ days: 'Lunes a Viernes', time: '' }],
      active: true,
    })
  }

  const removeBranch = async (index: number) => {
    const branch = branches.value[index]
    if (!branch) return
    const confirmed = await dialog.confirm({
      title: '¿Quitar esta sucursal?',
      message: 'Dejará de aparecer en la web y en el bot cuando guardes los cambios.',
      detail: [branch.name, branch.address].filter(Boolean).join(' · ') || undefined,
      confirmLabel: 'Quitar',
      tone: 'danger',
      icon: 'fa-solid fa-location-dot',
    })
    if (!confirmed) return
    branches.value.splice(index, 1)
  }

  /** Limpia espacios y filas vacías antes de enviar. */
  const payload = () => ({
    city: city.value.trim(),
    branches: branches.value.map((branch) => ({
      name: branch.name.trim(),
      address: branch.address.trim(),
      mapsUrl: branch.mapsUrl.trim(),
      hours: branch.hours
        .map((slot) => ({ days: slot.days.trim(), time: slot.time.trim() }))
        .filter((slot) => slot.days || slot.time),
      active: branch.active,
    })),
  })

  const validate = (data: ReturnType<typeof payload>) => {
    if (!data.city) return 'Escribe la ciudad.'
    if (!data.branches.length) return 'Agrega al menos una sucursal.'
    for (const branch of data.branches) {
      const label = branch.name || 'Una sucursal'
      if (!branch.name) return 'Cada sucursal necesita un nombre.'
      if (!branch.address) return `${label} no tiene dirección.`
      if (branch.mapsUrl && !isMapsUrl(branch.mapsUrl)) return `El link de Maps de ${label} debe empezar con https://`
      if (branch.hours.some((slot) => !slot.days || !slot.time)) return `${label} tiene un horario incompleto (días y horario).`
    }
    return ''
  }

  const save = async () => {
    const data = payload()
    const problem = validate(data)
    if (problem) {
      await dialog.notify({ title: 'Revisa los datos', message: problem, tone: 'warning' })
      return
    }
    saving.value = true
    try {
      apply(await saveStoreSettings(data))
      flash('Sucursales guardadas. La web y el bot ya usan los datos nuevos.')
    } catch (caught) {
      await dialog.notify({ title: 'No se pudo guardar', message: errorMessage(caught, 'Revisa los datos.'), tone: 'danger' })
    } finally {
      saving.value = false
    }
  }

  return {
    loading,
    loadError,
    saving,
    notice,
    city,
    branches,
    updatedBy,
    updatedAt,
    activeBranches,
    load,
    addBranch,
    removeBranch,
    save,
  }
}
