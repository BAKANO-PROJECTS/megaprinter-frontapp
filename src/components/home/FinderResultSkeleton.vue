<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Misma forma que FinderResultCard: miniatura de 72×60, tres líneas y flecha.
</script>

<template>
  <div class="result-skeleton" aria-hidden="true">
    <BaseSkeleton width="72px" height="60px" radius="6px" />
    <div class="copy">
      <BaseSkeleton width="70px" height="10px" radius="4px" />
      <BaseSkeleton width="85%" height="14px" radius="4px" />
      <BaseSkeleton width="48px" height="16px" radius="4px" />
    </div>
    <BaseSkeleton width="12px" height="12px" radius="3px" />
  </div>
</template>

<style scoped lang="scss">
.result-skeleton {
  display: flex;
  flex: 1 1 260px;
  align-items: center;
  gap: $space-4;
  padding: $space-3;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;
}

.copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: $space-1;
}
</style>
