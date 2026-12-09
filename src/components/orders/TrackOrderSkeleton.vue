<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma del pedido en el seguimiento mientras llega: título, estado, pasos y productos.
</script>

<template>
  <div class="track-skeleton" role="status" aria-live="polite">
    <span class="visually-hidden">Buscando tu pedido</span>
    <BaseSkeleton width="150px" height="20px" />
    <BaseSkeleton width="55%" height="30px" radius="8px" />
    <BaseSkeleton width="80%" height="16px" />
    <div class="steps">
      <div v-for="n in 4" :key="n" class="step">
        <BaseSkeleton variant="circle" width="34px" />
        <div class="copy">
          <BaseSkeleton width="130px" height="14px" />
          <BaseSkeleton width="100px" height="10px" />
        </div>
      </div>
    </div>
    <div class="summary">
      <div v-for="n in 3" :key="n" class="line">
        <BaseSkeleton width="55%" height="14px" />
        <BaseSkeleton width="64px" height="14px" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.track-skeleton {
  @include stack($space-5);
}

.steps {
  @include stack($space-3);
}

.step {
  @include row($space-3);
}

.copy {
  @include stack(6px);
}

.summary {
  display: flex;
  flex-direction: column;
  border: 1px solid $border-subtle;
  border-radius: $radius-sm;
}

.line {
  @include row($space-3);
  justify-content: space-between;
  padding: $space-3 $space-4;
  border-top: 1px solid $border-subtle;

  &:first-child {
    border-top: 0;
  }
}
</style>
