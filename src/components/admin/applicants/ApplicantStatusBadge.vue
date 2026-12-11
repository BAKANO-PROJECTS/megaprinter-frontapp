<script setup lang="ts">
import type { ApplicationStatus } from '@/services/careers'
import { STATUS_META } from './applicantHelpers'

defineProps<{ status: ApplicationStatus }>()
</script>

<template>
  <span class="badge" :class="`badge--${status}`">
    <i :class="STATUS_META[status].icon" aria-hidden="true"></i>{{ STATUS_META[status].label }}
  </span>
</template>

<style scoped lang="scss">
.badge {
  @include badge;
  gap: 6px;
  white-space: nowrap;

  i {
    font-size: 0.7em;
  }

  &--nuevo {
    background: $magenta-wash;
    color: $magenta-deep;
  }

  &--revisado {
    background: $cyan-wash;
    color: $cyan-dark;
  }

  &--contactado {
    background: $ok-wash;
    color: $ok;
  }

  &--descartado {
    background: $surface-sunken;
    color: $text-muted;
  }
}
</style>
