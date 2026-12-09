<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppSelect, { type SelectOption } from '@/components/ui/AppSelect.vue'
import TicketTag from '@/components/admin/tickets/TicketTag.vue'
import { tagLook } from '@/components/admin/tickets/ticketSmart'
import type { TypeFilter } from '@/composables/useTicketFilters'

/** Barra de filtros del tablero: búsqueda, tipo, equipo, etiqueta y cómo va lo filtrado. */
const props = defineProps<{
  deviceOptions: Array<{ value: string; label: string; count: number }>
  tagOptions: Array<{ value: string; count: number }>
  breakdown: Array<{ value: string; label: string; icon: string; count: number }>
  shown: number
  mineCount: number
  closedCount: number
  active: boolean
}>()
const emit = defineEmits<{ clear: [] }>()

const search = defineModel<string>('search', { required: true })
const mineOnly = defineModel<boolean>('mineOnly', { required: true })
const showClosed = defineModel<boolean>('showClosed', { required: true })
const typeFilter = defineModel<TypeFilter>('typeFilter', { required: true })
const deviceFilter = defineModel<string>('deviceFilter', { required: true })
const tagFilter = defineModel<string>('tagFilter', { required: true })

// Al cambiar tipo o equipo, la etiqueta elegida puede ya no existir ahí.
watch([typeFilter, deviceFilter], () => (tagFilter.value = ''))

// Las 12 etiquetas con más tickets; el resto (casi siempre de 1) a un clic.
const TOP_TAGS = 12
const allTags = ref(false)
const shownTags = computed(() => {
  const list = allTags.value ? props.tagOptions : props.tagOptions.slice(0, TOP_TAGS)
  const picked = props.tagOptions.find((tag) => tag.value === tagFilter.value)
  return picked && !list.includes(picked) ? [...list, picked] : list
})

// Buscador con TODAS las etiquetas: encontrar una entre muchas sin abrir "Ver todas".
const tagSelectOptions = computed<SelectOption[]>(() => [
  { value: '', label: 'Todas las etiquetas', icon: 'fa-solid fa-tags' },
  ...props.tagOptions.map((tag) => ({
    value: tag.value,
    label: tag.value,
    icon: tagLook(tag.value).icon,
    description: `${tag.count} ticket${tag.count === 1 ? '' : 's'}`,
  })),
])
const pickTag = (value: string | number | null) => (tagFilter.value = value ? String(value) : '')

const TYPES: Array<{ value: TypeFilter; label: string; icon?: string }> = [
  { value: 'todos', label: 'Todo' },
  { value: 'servicio_tecnico', label: 'Servicio', icon: 'fa-solid fa-screwdriver-wrench' },
  { value: 'suministros', label: 'Suministros', icon: 'fa-solid fa-box-open' },
]
</script>

<template>
  <section class="filters" data-admin-reveal aria-label="Filtrar tickets">
    <div class="row">
      <label class="search">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <span class="visually-hidden">Buscar ticket</span>
        <input v-model="search" type="search" placeholder="Ej.: laptop pantalla, ST-00450, cliente o teléfono" />
      </label>
      <div class="pills" role="group" aria-label="Tipo">
        <button type="button" :class="{ active: mineOnly }" :aria-pressed="mineOnly" @click="mineOnly = !mineOnly">
          <i class="fa-solid fa-user-check" aria-hidden="true"></i> Mis tickets <strong>{{ mineCount }}</strong>
        </button>
        <button v-for="type in TYPES" :key="type.value" type="button" :class="{ active: typeFilter === type.value }" :aria-pressed="typeFilter === type.value" @click="typeFilter = type.value">
          <i v-if="type.icon" :class="type.icon" aria-hidden="true"></i> {{ type.label }}
        </button>
        <button type="button" :class="{ active: showClosed }" :aria-pressed="showClosed" @click="showClosed = !showClosed">
          <i class="fa-solid fa-box-archive" aria-hidden="true"></i> Entregados y cancelados <strong>{{ closedCount }}</strong>
        </button>
      </div>
    </div>

    <div class="row">
      <div class="pills" role="group" aria-label="Equipo">
        <button type="button" :class="{ active: !deviceFilter }" :aria-pressed="!deviceFilter" @click="deviceFilter = ''">Todos los equipos</button>
        <button
          v-for="device in deviceOptions"
          :key="device.value"
          type="button"
          class="tag-button"
          :class="{ active: deviceFilter === device.value, dim: deviceFilter && deviceFilter !== device.value }"
          :aria-pressed="deviceFilter === device.value"
          @click="deviceFilter = deviceFilter === device.value ? '' : device.value"
        >
          <TicketTag :tag-key="device.value" :label="device.label" :count="device.count" />
        </button>
      </div>
    </div>

    <div class="row tag-row" role="group" aria-label="Etiqueta">
      <div class="tag-select">
        <AppSelect
          :model-value="tagFilter"
          :options="tagSelectOptions"
          size="sm"
          icon="fa-solid fa-tag"
          searchable
          search-placeholder="Buscar etiqueta…"
          aria-label="Filtrar por etiqueta"
          @update:model-value="pickTag"
        />
      </div>
      <button
        v-for="tag in shownTags"
        :key="tag.value"
        type="button"
        class="tag-button"
        :class="{ active: tagFilter === tag.value, dim: tagFilter && tagFilter !== tag.value }"
        :aria-pressed="tagFilter === tag.value"
        @click="tagFilter = tagFilter === tag.value ? '' : tag.value"
      >
        <TicketTag :tag-key="tag.value" :label="tag.value" :count="tag.count" />
      </button>
      <button v-if="tagOptions.length > TOP_TAGS" type="button" class="more" @click="allTags = !allTags">
        {{ allTags ? 'Ver menos' : `Ver todas (${tagOptions.length})` }}
      </button>
    </div>

    <p class="pulse" aria-live="polite">
      <strong>{{ shown }} ticket{{ shown === 1 ? '' : 's' }}</strong>
      <span v-for="item in breakdown" :key="item.value"><i :class="item.icon" aria-hidden="true"></i> {{ item.label }} {{ item.count }}</span>
      <button v-if="active" type="button" class="clear" @click="emit('clear')"><i class="fa-solid fa-xmark" aria-hidden="true"></i> Limpiar filtros</button>
    </p>
  </section>
</template>

<style scoped lang="scss">
.filters {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3;
}

.search {
  @include admin-search;
  flex: 1 1 280px;
  max-width: 460px;
}

.pills {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;

  button:not(.tag-button) {
    @include admin-pill;
  }
}

.tag-row {
  gap: $space-2;
}

.tag-select {
  flex: 1 1 100%;
  min-width: 0;
}

// Las etiquetas de color son el filtro: la elegida se marca y las demás se apagan.
.tag-button {
  padding: 2px;
  border: 2px solid transparent;
  border-radius: 999px;
  background: none;
  cursor: pointer;
  transition: opacity 0.15s ease, border-color 0.15s ease;
  @include focus-ring($brand-300);

  &.active {
    border-color: currentColor;
    color: $text-strong;
  }

  &.dim {
    opacity: 0.45;
  }

  &:hover {
    opacity: 1;
  }
}

.pulse {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2 $space-4;
  color: $text-muted;
  font-size: $admin-text-sm;

  strong {
    color: $text-strong;
  }

  span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
}

.more,
.clear {
  min-height: 44px;
  border: 0;
  background: none;
  color: $brand-600;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  @include focus-ring($brand-300);
}

@include from($bp-md) {
  .tag-select {
    flex: 0 1 260px;
  }
}
</style>
