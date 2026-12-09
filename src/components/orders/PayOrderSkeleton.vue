<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma de la página de pago mientras llega el pedido: título, saludo,
// resumen de líneas y botón de pago.
</script>

<template>
  <div class="pay-skeleton" role="status" aria-live="polite">
    <span class="visually-hidden">Buscando tu pedido</span>
    <BaseSkeleton width="62%" height="30px" radius="8px" />
    <BaseSkeleton variant="text" :lines="2" height="14px" />
    <div class="summary">
      <div v-for="n in 2" :key="n" class="line">
        <BaseSkeleton width="58%" height="14px" />
        <BaseSkeleton width="64px" height="14px" />
      </div>
      <div class="line total">
        <BaseSkeleton width="96px" height="16px" />
        <BaseSkeleton width="84px" height="20px" />
      </div>
    </div>
    <BaseSkeleton height="48px" radius="12px" />
    <div class="footer">
      <BaseSkeleton width="140px" height="36px" radius="8px" />
      <BaseSkeleton width="160px" height="36px" radius="8px" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.pay-skeleton {
  @include stack($space-5);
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

  &.total {
    background: $surface-sunken;
  }
}

.footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: $space-2;
}
</style>
