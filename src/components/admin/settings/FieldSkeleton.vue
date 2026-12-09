<script setup lang="ts">
// Forma de un campo de formulario (etiqueta + input) mientras carga.
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

withDefaults(defineProps<{ labelWidth?: string }>(), { labelWidth: '90px' })
</script>

<template>
  <div class="field-skeleton" aria-hidden="true">
    <BaseSkeleton :width="labelWidth" height="12px" />
    <BaseSkeleton height="48px" radius="6px" />
  </div>
</template>

<style scoped lang="scss">
.field-skeleton {
  @include stack($space-2);
  min-width: 0;
  flex: 1;
}
</style>
