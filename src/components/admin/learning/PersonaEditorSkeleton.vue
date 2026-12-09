<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma del formulario de personalidad mientras carga: tono, dos listas de reglas, nota y botón.
</script>

<template>
  <div class="card" role="status" aria-busy="true" aria-label="Preparando personalidad">
    <div class="field">
      <BaseSkeleton width="150px" height="0.85rem" radius="4px" />
      <BaseSkeleton height="112px" radius="10px" />
    </div>
    <div v-for="n in 2" :key="n" class="rules">
      <BaseSkeleton width="170px" height="1rem" radius="4px" />
      <BaseSkeleton v-for="row in 2" :key="row" height="46px" radius="10px" />
      <div class="add">
        <BaseSkeleton height="46px" radius="10px" class="grow" />
        <BaseSkeleton width="112px" height="46px" radius="999px" />
      </div>
    </div>
    <BaseSkeleton height="64px" radius="10px" />
    <div class="footer">
      <BaseSkeleton width="190px" height="46px" radius="999px" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.card {
  @include admin-card($space-5);
  @include stack($space-5);
}

.field,
.rules {
  @include stack($space-2);
}

.add {
  display: flex;
  flex-direction: column;
  gap: $space-2;

  .grow {
    flex: 1;
  }
}

.footer {
  display: flex;
  justify-content: flex-end;
}

@include from($bp-sm) {
  .add {
    flex-direction: row;
  }
}
</style>
