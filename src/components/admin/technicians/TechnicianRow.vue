<script setup lang="ts">
// Fila de un técnico: avatar, datos de acceso y acciones (editar, activar/desactivar).
import type { InternalUser } from '@/services/users'
import { initials } from '@/components/admin/users/memberHelpers'
import { accessLines } from './technicianHelpers'

defineProps<{ tech: InternalUser; saving: boolean; toggling: boolean }>()
const emit = defineEmits<{ edit: []; toggle: [] }>()
</script>

<template>
  <li class="member" :class="{ inactive: !tech.active }">
    <span class="avatar" aria-hidden="true">{{ initials(tech.name) }}</span>
    <div class="member-copy">
      <strong>
        <span class="name">{{ tech.name }}</span>
        <small v-if="!tech.active" class="off">Desactivado</small>
      </strong>
      <span v-for="line in accessLines(tech)" :key="line.text" class="access">
        <i :class="line.icon" aria-hidden="true"></i>{{ line.text }}
      </span>
    </div>
    <div class="member-side">
      <button type="button" class="action" :disabled="saving" title="Editar o cambiar contraseña" @click="emit('edit')">
        <i class="fa-solid fa-pen" aria-hidden="true"></i><span>Editar</span>
      </button>
      <button type="button" class="action" :class="tech.active ? 'danger' : 'ok'" :disabled="toggling" @click="emit('toggle')">
        <i
          :class="toggling ? 'fa-solid fa-spinner fa-spin' : tech.active ? 'fa-solid fa-user-slash' : 'fa-solid fa-user-check'"
          aria-hidden="true"
        ></i>
        <span>{{ tech.active ? 'Desactivar' : 'Activar' }}</span>
      </button>
    </div>
  </li>
</template>

<style scoped lang="scss">
.member {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3;
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;

  &:last-child {
    border-bottom: 0;
  }

  &.inactive {
    background: $surface-page;

    .avatar {
      background: $surface-sunken;
      color: $text-muted;
    }

    .name {
      color: $text-muted;
    }
  }
}

.avatar {
  display: flex;
  width: 44px;
  height: 44px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-pill;
  background: $cyan-mist;
  color: $cyan-dark;
  font-size: $admin-text-sm;
  font-weight: $weight-bold;
  letter-spacing: 0.02em;
}

.member-copy {
  @include stack(2px);
  min-width: 0;
  flex: 1 1 180px;

  strong {
    @include row($space-2);
    min-width: 0;
    color: $text-strong;
    font-size: $admin-text-base;
    font-weight: $weight-semibold;
  }

  .name {
    @include truncate;
  }

  .off {
    @include admin-badge($danger-500, $danger-100);
    flex: none;
  }

  .access {
    @include row(6px);
    @include truncate;
    color: $text-body;
    font-size: $admin-text-sm;

    i {
      width: 14px;
      color: $text-muted;
      text-align: center;
    }
  }
}

// En el celular las acciones bajan a su propia fila, a todo el ancho.
.member-side {
  display: flex;
  flex: 1 1 100%;
  gap: $space-2;
}

.action {
  @include button-secondary;
  flex: 1;
  min-height: 44px;
  padding: $space-2 $space-3;
  font-size: $admin-text-sm;

  &.danger:hover:not(:disabled) {
    border-color: $danger-500;
    color: $danger-500;
  }

  &.ok {
    border-color: $cyan;
    color: $cyan-dark;
  }
}

@include from($bp-sm) {
  .member-side,
  .action {
    flex: none;
  }
}
</style>
