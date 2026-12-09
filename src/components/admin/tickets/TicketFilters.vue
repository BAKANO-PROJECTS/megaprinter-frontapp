<script setup lang="ts">
import { watch } from 'vue'
import { DEVICE_ICON } from '@/services/tickets'
import type { TypeFilter } from '@/composables/useTicketFilters'

/** Barra de filtros del tablero: búsqueda, tipo, equipo, etiqueta y cómo va lo filtrado. */
defineProps<{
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
        <button v-for="device in deviceOptions" :key="device.value" type="button" :class="{ active: deviceFilter === device.value }" :aria-pressed="deviceFilter === device.value" @click="deviceFilter = deviceFilter === device.value ? '' : device.value">
          <i :class="DEVICE_ICON[device.value] ?? 'fa-solid fa-circle-question'" aria-hidden="true"></i> {{ device.label }} <strong>{{ device.count }}</strong>
        </button>
      </div>
      <label class="tag-select">
        <i class="fa-solid fa-tag" aria-hidden="true"></i>
        <span class="visually-hidden">Etiqueta</span>
        <select v-model="tagFilter">
          <option value="">Todas las etiquetas</option>
          <option v-for="tag in tagOptions" :key="tag.value" :value="tag.value">{{ tag.value }} ({{ tag.count }})</option>
        </select>
      </label>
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
  display: grid;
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

  button {
    @include admin-pill;
  }
}

.tag-select {
  @include admin-search;
  flex: 0 1 300px;

  select {
    width: 100%;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    outline: none;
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

.clear {
  border: 0;
  background: none;
  color: $brand-600;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  @include focus-ring($brand-300);
}
</style>
