<script setup lang="ts">
// Tarjeta con cabecera (ícono, título y conteo opcional) para cada bloque del reporte.
defineProps<{ title: string; icon: string; count?: number }>()
</script>

<template>
  <section class="panel">
    <header class="panel-head">
      <h2><i :class="icon" aria-hidden="true"></i> {{ title }}</h2>
      <span v-if="count != null" class="count">{{ count }}</span>
    </header>
    <slot />
  </section>
</template>

<style scoped lang="scss">
.panel {
  @include admin-card(0);
  overflow: hidden;
}

.panel-head {
  @include row($space-2);
  justify-content: space-between;
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;

  h2 {
    @include row($space-2);
    color: $text-strong;
    font-size: $admin-text-lg;

    i {
      color: $cyan-deep;
    }
  }

  .count {
    @include admin-badge;
  }
}

.panel :deep(.panel-empty) {
  padding: $space-4;
}
</style>
