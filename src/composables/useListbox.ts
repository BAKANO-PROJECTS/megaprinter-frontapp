import { computed, nextTick, ref, watch, type Ref } from 'vue'

export interface ListboxOption {
  value: string | number
  label: string
  description?: string
  disabled?: boolean
}

/** Quita tildes y pasa a minúsculas para buscar "cotizacion" y encontrar "Cotización". */
export const normalizeText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/**
 * Estado y teclado de una lista de opciones con búsqueda: filtro sin tildes,
 * opción resaltada, flechas/Inicio/Fin/Enter y salto por letra cuando no hay
 * buscador. Lo usa AppSelect; queda aparte para no mezclarlo con el panel.
 */
export function useListbox<T extends ListboxOption>(opts: {
  options: Ref<T[]>
  selected: Ref<string | number | null>
  open: Ref<boolean>
  searchable: Ref<boolean>
  list: Ref<HTMLElement | null>
  onPick: (option: T) => void
}) {
  const query = ref('')
  const active = ref(-1)

  const visible = computed(() => {
    const q = normalizeText(query.value.trim())
    if (!q) return opts.options.value
    const words = q.split(/\s+/)
    return opts.options.value.filter((o) => {
      const text = normalizeText(`${o.label} ${o.description ?? ''}`)
      return words.every((w) => text.includes(w))
    })
  })

  const move = (step: number) => {
    const total = visible.value.length
    if (!total) return
    let i = active.value
    for (let n = 0; n < total; n += 1) {
      i = (i + step + total) % total
      if (!visible.value[i]?.disabled) break
    }
    active.value = i
  }

  let typed = ''
  let typedTimer = 0
  const typeAhead = (key: string) => {
    typed += key.toLowerCase()
    clearTimeout(typedTimer)
    typedTimer = window.setTimeout(() => (typed = ''), 600)
    const i = visible.value.findIndex((o) => normalizeText(o.label).startsWith(typed))
    if (i >= 0) active.value = i
  }

  const onKeydown = (e: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      Home: () => ((active.value = -1), move(1)),
      End: () => ((active.value = 0), move(-1)),
      Enter: () => {
        const option = visible.value[active.value]
        if (option) opts.onPick(option)
      },
    }
    if (!opts.searchable.value) actions[' '] = actions.Enter!
    const action = actions[e.key]
    if (action) {
      e.preventDefault()
      action()
    } else if (!opts.searchable.value && e.key.length === 1) {
      typeAhead(e.key)
    }
  }

  watch(opts.open, (isOpen) => {
    if (!isOpen) return
    query.value = ''
    active.value = Math.max(0, opts.options.value.findIndex((o) => o.value === opts.selected.value))
  })

  watch(query, () => (active.value = visible.value.length ? 0 : -1))

  watch(active, async (i) => {
    await nextTick()
    opts.list.value?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest' })
  })

  return { query, active, visible, onKeydown }
}
