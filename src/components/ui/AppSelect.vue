<script setup lang="ts">
// Reemplazo del <select> nativo. Búsqueda sin tildes cuando hay más de 8
// opciones (o con `searchable`), teclado completo y, en móvil, hoja inferior.
import { computed, nextTick, ref, toRef, useId, watch } from 'vue'
import BasePopover from '@/components/ui/BasePopover.vue'
import { useListbox } from '@/composables/useListbox'

export interface SelectOption<T extends string | number = string> {
  value: T
  label: string
  icon?: string
  description?: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    options: SelectOption<string | number>[]
    placeholder?: string
    disabled?: boolean
    /** Ícono decorativo a la izquierda del valor. */
    icon?: string
    tone?: 'light' | 'dark'
    size?: 'sm' | 'md'
    /** Texto para lectores de pantalla cuando no hay <label> visible. */
    ariaLabel?: string
    /** Fuerza (true) o apaga (false) el buscador; por defecto aparece con más de 8 opciones. */
    searchable?: boolean
    searchPlaceholder?: string
  }>(),
  {
    placeholder: 'Selecciona una opción',
    disabled: false,
    icon: undefined,
    tone: 'light',
    size: 'md',
    ariaLabel: undefined,
    searchable: undefined,
    searchPlaceholder: 'Buscar…',
  },
)

const model = defineModel<string | number | null>({ default: null })
const emit = defineEmits<{ change: [value: string | number | null] }>()

const id = useId()
const trigger = ref<HTMLButtonElement | null>(null)
const list = ref<HTMLElement | null>(null)
const search = ref<HTMLInputElement | null>(null)
const open = ref(false)

const withSearch = computed(() => props.searchable ?? props.options.length > 8)
const selected = computed(() => props.options.find((option) => option.value === model.value) ?? null)

const close = (returnFocus = true) => {
  if (!open.value) return
  open.value = false
  if (returnFocus) trigger.value?.focus()
}

const pick = (option: SelectOption<string | number>) => {
  if (option.disabled) return
  model.value = option.value
  emit('change', option.value)
  close()
}

const { query, active, visible, onKeydown } = useListbox({
  options: toRef(props, 'options'),
  selected: model,
  open,
  searchable: withSearch,
  list,
  onPick: pick,
})

const toggle = () => {
  if (props.disabled) return
  if (open.value) close()
  else open.value = true
}

const onTriggerKeydown = (event: KeyboardEvent) => {
  if (!['ArrowDown', 'ArrowUp'].includes(event.key) || open.value) return
  event.preventDefault()
  open.value = true
}

watch(open, async (isOpen) => {
  if (!isOpen) return
  await nextTick()
  // Doble frame: espera a que el Teleport y la transición pinten el panel.
  requestAnimationFrame(() => (withSearch.value ? search.value : list.value)?.focus())
})
</script>

<template>
  <div class="app-select" :class="[`tone-${tone}`, `size-${size}`, { open, disabled }]">
    <button
      ref="trigger"
      type="button"
      class="select-trigger"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="`${id}-list`"
      :aria-label="ariaLabel"
      :disabled="disabled"
      @click="toggle"
      @keydown="onTriggerKeydown"
    >
      <i v-if="icon && !selected?.icon" class="lead-icon" :class="icon" aria-hidden="true"></i>
      <span class="value" :class="{ placeholder: !selected }">
        <i v-if="selected?.icon" :class="selected.icon" aria-hidden="true"></i>
        {{ selected?.label ?? placeholder }}
      </span>
      <i class="chevron fa-solid fa-chevron-down" aria-hidden="true"></i>
    </button>

    <BasePopover :open="open" :anchor="trigger" :title="ariaLabel || placeholder" :min-width="240" @close="close(false)">
      <div class="select-panel" @keydown="onKeydown">
        <div v-if="withSearch" class="select-search">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <input ref="search" v-model="query" type="text" :placeholder="searchPlaceholder" aria-label="Buscar opción" />
        </div>
        <ul
          :id="`${id}-list`"
          ref="list"
          class="select-list"
          role="listbox"
          tabindex="-1"
          :aria-label="ariaLabel || placeholder"
          :aria-activedescendant="active >= 0 ? `${id}-op-${active}` : undefined"
        >
          <li
            v-for="(option, index) in visible"
            :id="`${id}-op-${index}`"
            :key="String(option.value)"
            :data-i="index"
            role="option"
            :aria-selected="option.value === model"
            :aria-disabled="option.disabled"
            :class="{ highlighted: index === active, selected: option.value === model, disabled: option.disabled }"
            @pointermove="active = index"
            @click="pick(option)"
          >
            <i v-if="option.icon" :class="option.icon" aria-hidden="true"></i>
            <span>
              <strong>{{ option.label }}</strong>
              <small v-if="option.description">{{ option.description }}</small>
            </span>
            <i v-if="option.value === model" class="check fa-solid fa-check" aria-hidden="true"></i>
          </li>
          <li v-if="!visible.length" class="empty">
            {{ query ? `Sin resultados para “${query}”` : 'Sin opciones' }}
          </li>
        </ul>
      </div>
    </BasePopover>
  </div>
</template>

<style scoped lang="scss" src="./AppSelect.scss"></style>
