<script setup lang="ts">
// Forma de una fila de «Lo más reciente» mientras carga.
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

defineProps<{ wide?: boolean }>()
</script>

<template>
  <li class="row-skeleton" aria-hidden="true">
    <BaseSkeleton variant="circle" width="40px" />
    <div class="copy">
      <BaseSkeleton :width="wide ? '55%' : '40%'" height="16px" />
      <BaseSkeleton :width="wide ? '70%' : '62%'" height="12px" />
      <BaseSkeleton width="110px" height="11px" />
    </div>
    <div class="amount">
      <BaseSkeleton width="72px" height="16px" />
      <BaseSkeleton width="84px" height="22px" radius="999px" />
    </div>
  </li>
</template>

<style scoped lang="scss">
.row-skeleton {
  @include row($space-3);
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;

  &:last-child {
    border-bottom: 0;
  }
}

.copy {
  @include stack(7px);
  min-width: 0;
  flex: 1;
}

.amount {
  @include stack(8px);
  flex: none;
  align-items: flex-end;
}
</style>
