<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Tarjetas fantasma con la forma de PhotoCard: foto cuadrada a la izquierda y texto con acciones.
withDefaults(defineProps<{ count?: number }>(), { count: 4 })
</script>

<template>
  <div class="grid" role="status" aria-busy="true" aria-label="Preparando fotos">
    <div v-for="n in count" :key="n" class="photo">
      <div class="thumb"><BaseSkeleton height="100%" radius="0" /></div>
      <div class="body">
        <BaseSkeleton variant="text" :lines="2" height="0.95rem" />
        <BaseSkeleton width="58%" height="0.8rem" radius="4px" />
        <BaseSkeleton width="40%" height="0.7rem" radius="4px" />
        <div class="actions">
          <BaseSkeleton width="120px" height="44px" radius="999px" />
          <BaseSkeleton width="44px" height="44px" radius="10px" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.grid {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.photo {
  @include admin-card(0);
  display: flex;
  min-width: 0;
  flex: 1 1 100%;
  overflow: hidden;
}

.thumb {
  display: flex;
  width: 112px;
  flex: none;
  aspect-ratio: 1;
}

.body {
  @include stack($space-2);
  min-width: 0;
  flex: 1;
  padding: $space-3;
}

.actions {
  display: flex;
  justify-content: space-between;
  gap: $space-2;
  margin-top: auto;
}

@include from($bp-md) {
  .photo {
    flex: 1 1 calc(50% - #{$space-3});
    max-width: calc(50% - #{$space-3} / 2);
  }
}
</style>
