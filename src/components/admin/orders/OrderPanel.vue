<script setup lang="ts">
// Tarjeta de sección del detalle del pedido: título con ícono y, a la derecha,
// un espacio opcional (slot «aside») para un estado o etiqueta.
defineProps<{ icon: string; title: string; attention?: boolean }>()
</script>

<template>
  <section class="panel" :class="{ attention }">
    <div class="panel-head">
      <h3 class="section-title"><i :class="icon" aria-hidden="true"></i> {{ title }}</h3>
      <slot name="aside" />
    </div>
    <slot />
  </section>
</template>

<style scoped lang="scss">
.panel {
  @include stack($space-4);
  padding: $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;

  &.attention {
    border-color: rgba($yellow-deep, 0.4);
    box-shadow: 0 0 0 3px rgba($yellow, 0.18);
  }
}

.panel-head {
  @include row($space-3);
  flex-wrap: wrap;
  justify-content: space-between;
}

.section-title {
  @include row($space-2);
  color: $text-strong;
  font-family: $font-sans;
  font-size: $admin-text-base;
  font-weight: $weight-bold;

  i {
    color: $cyan-deep;
    font-size: $admin-text-sm;
  }
}

@include from($bp-md) {
  .panel {
    padding: $space-5;
  }
}
</style>
