<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma del recibo de Payphone mientras se confirma la transacción:
// ícono de estado, título, mensaje, transacción y botones.
</script>

<template>
  <div class="receipt-skeleton" role="status" aria-live="polite">
    <span class="visually-hidden">Confirmando tu pago: estamos validando la transacción con Payphone.</span>
    <BaseSkeleton variant="circle" width="48px" tone="dark" />
    <!-- Marca y antetítulo reales: ya se conocen antes de confirmar. -->
    <slot />
    <BaseSkeleton width="220px" height="30px" radius="8px" tone="dark" />
    <div class="message">
      <BaseSkeleton width="100%" height="14px" tone="dark" />
      <BaseSkeleton width="78%" height="14px" tone="dark" />
    </div>
    <BaseSkeleton width="240px" height="34px" radius="6px" tone="dark" />
    <div class="actions">
      <BaseSkeleton width="150px" height="46px" radius="12px" tone="dark" />
      <BaseSkeleton width="170px" height="46px" radius="12px" tone="dark" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.receipt-skeleton {
  @include stack($space-4);
  width: 100%;
  align-items: center;
}

.message {
  @include stack($space-2);
  width: 100%;
  max-width: 360px;
  align-items: center;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: $space-3;
  margin-top: $space-2;
}
</style>
