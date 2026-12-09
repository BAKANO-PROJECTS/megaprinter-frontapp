<script setup lang="ts">
// Fila de un acceso interno: avatar, nombre, correo, fecha de alta y eliminar.
import type { InternalUser } from '@/services/users'
import { avatarTone, formatShortDate, initials } from './memberHelpers'

defineProps<{ user: InternalUser; isSelf: boolean; deleting: boolean }>()
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <li class="member">
    <span class="avatar" :class="avatarTone(user.email)" aria-hidden="true">{{ initials(user.name) }}</span>
    <div class="member-copy">
      <strong>
        <span class="name">{{ user.name }}</span>
        <small v-if="isSelf" class="you">Tú</small>
      </strong>
      <span class="email">{{ user.email }}</span>
    </div>
    <div class="member-side">
      <time :datetime="user.createdAt" title="Fecha de alta">
        <i class="fa-regular fa-calendar" aria-hidden="true"></i>{{ formatShortDate(user.createdAt) }}
      </time>
      <button
        v-if="!isSelf"
        type="button"
        class="delete"
        :disabled="deleting"
        aria-label="Eliminar acceso"
        title="Eliminar acceso"
        @click="emit('remove')"
      >
        <i :class="deleting ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-trash-can'" aria-hidden="true"></i>
      </button>
    </div>
  </li>
</template>

<style scoped lang="scss">
.member {
  @include row($space-3);
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;
  transition: background $duration-base $ease-out;

  &:last-child {
    border-bottom: 0;
  }

  @media (hover: hover) {
    &:hover {
      background: $surface-page;

      .delete {
        opacity: 1;
      }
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
  font-size: $admin-text-sm;
  font-weight: $weight-bold;
  letter-spacing: 0.02em;

  &.cyan {
    background: $cyan-mist;
    color: $cyan-dark;
  }

  &.magenta {
    background: $magenta-wash;
    color: $magenta-deep;
  }

  &.yellow {
    background: $yellow-wash;
    color: $yellow-deep;
  }

  &.key {
    background: $key-900;
    color: $text-on-dark;
  }
}

.member-copy {
  @include stack(2px);
  min-width: 0;
  flex: 1;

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

  .you {
    @include admin-badge($cyan-dark, $cyan-wash);
    flex: none;
  }

  .email {
    @include truncate;
    color: $text-body;
    font-size: $admin-text-sm;
  }
}

.member-side {
  @include row($space-2);
  flex: none;
}

time {
  display: none;
  align-items: center;
  gap: 6px;
  color: $text-muted;
  font-size: $admin-text-xs;
}

.delete {
  @include button-ghost($text-muted);
  width: 44px;
  height: 44px;
  padding: 0;

  &:hover:not(:disabled) {
    background: $danger-100;
    color: $danger-500;
  }
}

@include from($bp-sm) {
  time {
    display: inline-flex;
  }
}

@include from($bp-lg) {
  .delete {
    opacity: 0.55;
  }
}
</style>
