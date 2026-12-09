<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma de la sección de lecciones mientras carga: en vivo, tendencia por día y tarjetas de lección.
</script>

<template>
  <div class="learning-skeleton" role="status" aria-busy="true" aria-label="Preparando aprendizaje">
    <div class="card">
      <BaseSkeleton width="220px" height="1.2rem" radius="6px" />
      <div v-for="n in 3" :key="`r${n}`" class="review">
        <div class="row">
          <BaseSkeleton width="110px" height="22px" radius="999px" />
          <BaseSkeleton width="120px" height="0.7rem" radius="4px" />
        </div>
        <BaseSkeleton variant="text" :lines="2" height="0.85rem" />
      </div>
    </div>

    <div class="card">
      <BaseSkeleton width="180px" height="1.2rem" radius="6px" />
      <BaseSkeleton variant="text" :lines="2" />
      <div v-for="n in 5" :key="`d${n}`" class="day">
        <BaseSkeleton width="96px" height="0.9rem" radius="4px" />
        <BaseSkeleton width="80px" height="0.7rem" radius="4px" />
        <BaseSkeleton height="8px" radius="999px" class="grow" />
        <BaseSkeleton width="120px" height="0.7rem" radius="4px" />
      </div>
    </div>

    <div class="row">
      <BaseSkeleton v-for="n in 3" :key="`t${n}`" width="120px" height="44px" radius="999px" />
    </div>
    <div v-for="n in 3" :key="`l${n}`" class="card lesson">
      <div class="row">
        <BaseSkeleton width="120px" height="22px" radius="999px" />
        <BaseSkeleton width="150px" height="0.7rem" radius="4px" />
      </div>
      <BaseSkeleton variant="text" :lines="2" />
      <div class="row">
        <BaseSkeleton width="104px" height="44px" radius="999px" />
        <BaseSkeleton width="116px" height="44px" radius="999px" />
        <BaseSkeleton width="96px" height="44px" radius="999px" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.learning-skeleton {
  @include stack($space-4);
}

.card {
  @include admin-card($space-5);
  @include stack($space-3);

  &.lesson {
    padding: $space-4;
  }
}

.review {
  @include stack($space-2);
  padding-top: $space-3;
  border-top: 1px solid $border-subtle;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.day {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2 $space-3;
  padding-block: $space-2;
  border-top: 1px solid $border-subtle;

  .grow {
    flex: 1 1 120px;
  }
}
</style>
