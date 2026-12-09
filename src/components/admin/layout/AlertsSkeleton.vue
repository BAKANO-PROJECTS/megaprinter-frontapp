<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

/** Forma de la lista de alertas mientras llega la primera respuesta. */
</script>

<template>
  <ul class="alerts-skeleton" aria-busy="true" aria-label="Preparando las alertas">
    <li v-for="n in 4" :key="n" class="item">
      <BaseSkeleton variant="circle" width="30px" />
      <span class="copy">
        <BaseSkeleton :width="n % 2 ? '70%' : '55%'" height="14px" radius="4px" />
        <BaseSkeleton width="90%" height="12px" radius="4px" />
        <BaseSkeleton width="64px" height="10px" radius="4px" />
      </span>
    </li>
  </ul>
</template>

<style scoped lang="scss">
// Mismas medidas que .item de AlertsBell.
.item {
  @include row($space-3, flex-start);
  padding: $space-3 $space-4;
  border-bottom: 1px solid $border-subtle;
}

.copy {
  @include stack(6px);
  min-width: 0;
  flex: 1;
}
</style>
