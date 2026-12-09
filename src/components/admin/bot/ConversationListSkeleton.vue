<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Filas fantasma con la forma de una conversación: avatar redondo, nombre + hora y vista previa.
withDefaults(defineProps<{ rows?: number }>(), { rows: 7 })
</script>

<template>
  <div class="list-skeleton" role="status" aria-busy="true" aria-label="Preparando conversaciones">
    <div v-for="n in rows" :key="n" class="row">
      <BaseSkeleton variant="circle" width="44px" />
      <div class="copy">
        <div class="top">
          <BaseSkeleton :width="`${48 + ((n * 13) % 30)}%`" height="0.95rem" radius="4px" />
          <BaseSkeleton width="46px" height="0.7rem" radius="4px" />
        </div>
        <BaseSkeleton :width="`${70 + ((n * 7) % 25)}%`" height="0.85rem" radius="4px" />
        <div class="tags">
          <BaseSkeleton width="92px" height="20px" radius="999px" />
          <BaseSkeleton width="64px" height="20px" radius="999px" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.list-skeleton {
  display: flex;
  flex-direction: column;
}

.row {
  @include row($space-3, flex-start);
  padding: $space-4;
  border-bottom: 1px solid $border-subtle;
}

.copy {
  @include stack(8px);
  min-width: 0;
  flex: 1;
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.tags {
  display: flex;
  gap: 6px;
}
</style>
