<script setup lang="ts">
// Píldora con el total de personas con acceso (usuarios o técnicos).
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

defineProps<{ icon: string; count: number; label: string; loading?: boolean }>()
</script>

<template>
  <div class="team-count">
    <i :class="icon" aria-hidden="true"></i>
    <BaseSkeleton v-if="loading" width="18px" height="16px" radius="4px" />
    <strong v-else>{{ count }}</strong>
    <span>{{ label }}</span>
  </div>
</template>

<style scoped lang="scss">
.team-count {
  @include row($space-2);
  align-self: flex-start;
  padding: $space-2 $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-pill;
  background: $surface-card;
  color: $text-body;
  font-size: $admin-text-sm;

  i {
    color: $cyan-deep;
  }

  strong {
    color: $text-strong;
    font-family: $font-mono;
    font-size: $admin-text-base;
  }
}
</style>
