<script setup lang="ts">
// Editor de una sucursal: nombre, dirección, link de Maps, horarios y visibilidad.
import SettingsSwitch from './SettingsSwitch.vue'
import { isMapsUrl } from '@/composables/admin/useStoreSettings'
import type { Branch } from '@/services/store'

// El objeto se edita en sitio (es parte del estado reactivo de la vista).
const props = defineProps<{ branch: Branch }>()
const emit = defineEmits<{ remove: [] }>()

const addHour = () => props.branch.hours.push({ days: '', time: '' })
const removeHour = (index: number) => props.branch.hours.splice(index, 1)
const toggle = () => {
  // eslint-disable-next-line vue/no-mutating-props -- el padre entrega el objeto editable
  props.branch.active = !props.branch.active
}
const openMaps = () => {
  if (isMapsUrl(props.branch.mapsUrl)) window.open(props.branch.mapsUrl.trim(), '_blank', 'noopener')
}
</script>

<template>
  <article class="branch" :class="{ paused: !branch.active }">
    <div class="branch-top">
      <label class="field grow">
        <span>Nombre</span>
        <input v-model="branch.name" maxlength="60" placeholder="Sucursal 1" />
      </label>
      <span class="state-badge" :class="{ on: branch.active }">{{ branch.active ? 'Activa' : 'Oculta' }}</span>
    </div>

    <label class="field">
      <span>Dirección</span>
      <input v-model="branch.address" maxlength="200" placeholder="Av. Tungurahua 103, entre Luis Vernaza y Padre Solano" />
    </label>

    <div class="field">
      <span>Link de Google Maps</span>
      <div class="maps-row">
        <input v-model="branch.mapsUrl" type="url" maxlength="500" placeholder="https://maps.app.goo.gl/…" :aria-label="`Link de Maps de ${branch.name}`" />
        <button type="button" class="ghost" :disabled="!isMapsUrl(branch.mapsUrl)" @click="openMaps">
          <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Probar
        </button>
      </div>
    </div>

    <div class="field">
      <span>Horarios</span>
      <div class="hours">
        <div v-for="(slot, slotIndex) in branch.hours" :key="slotIndex" class="hour-row">
          <input v-model="slot.days" maxlength="60" placeholder="Lunes a Viernes" :aria-label="`Días, fila ${slotIndex + 1}`" />
          <input v-model="slot.time" maxlength="60" placeholder="8:30 AM – 7:00 PM" :aria-label="`Horario, fila ${slotIndex + 1}`" />
          <button type="button" class="icon danger" :aria-label="`Quitar fila ${slotIndex + 1}`" title="Quitar fila" @click="removeHour(slotIndex)">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
        <button type="button" class="link-btn" @click="addHour">
          <i class="fa-solid fa-plus" aria-hidden="true"></i> Agregar horario
        </button>
      </div>
    </div>

    <footer class="branch-actions">
      <label class="toggle-label">
        <SettingsSwitch :checked="branch.active" :label="`${branch.active ? 'Ocultar' : 'Activar'} ${branch.name}`" @toggle="toggle" />
        <span aria-hidden="true">{{ branch.active ? 'Se muestra' : 'No se muestra' }}</span>
      </label>
      <button type="button" class="icon danger" :aria-label="`Quitar ${branch.name}`" title="Quitar sucursal" @click="emit('remove')">
        <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
      </button>
    </footer>
  </article>
</template>

<style scoped lang="scss">
.branch {
  @include admin-card($space-5);
  @include stack($space-4);
  min-width: 0;

  &.paused {
    background: $surface-page;
  }
}

.field {
  @include admin-field;
  min-width: 0;

  &.grow {
    flex: 1;
  }
}

.branch-top {
  display: flex;
  align-items: flex-end;
  gap: $space-3;
}

.state-badge {
  @include admin-badge($text-muted, $surface-sunken);
  flex: none;
  margin-bottom: $space-3;

  &.on {
    background: $ok-wash;
    color: $ok;
  }
}

.maps-row {
  display: flex;
  flex-direction: column;
  gap: $space-2;

  input {
    flex: 1;
    min-width: 0;
  }

  @include from($bp-sm) {
    flex-direction: row;
    align-items: center;
  }
}

.ghost {
  @include button-secondary;
  flex: none;
}

.hours {
  @include stack($space-2);
}

.hour-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;

  input {
    flex: 1 1 140px;
    min-width: 0;
  }
}

.link-btn {
  @include button-ghost($cyan-deep);
  align-self: flex-start;
}

.branch-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
  padding-top: $space-3;
  border-top: 1px solid $border-subtle;
}

.toggle-label {
  @include row($space-2);
  color: $text-body;
  font-size: $admin-text-sm;
}

.icon {
  @include button-ghost($text-muted);
  width: 44px;
  height: 44px;
  flex: none;
  padding: 0;

  &.danger:hover:not(:disabled) {
    background: $danger-100;
    color: $danger-500;
  }
}
</style>
