<script setup lang="ts">
// Tarjeta de un indicador del resumen. Con `loading` muestra su skeleton.
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

defineProps<{
  icon: string
  tint: 'blue' | 'green' | 'brand' | 'amber'
  label: string
  value: string | number
  caption: string
  loading?: boolean
}>()
</script>

<template>
  <article class="metric" :aria-busy="loading">
    <header>
      <span class="metric-icon" :class="tint"><i :class="icon" aria-hidden="true"></i></span>{{ label }}
    </header>
    <BaseSkeleton v-if="loading" class="value-skeleton" width="60%" height="36px" radius="6px" />
    <strong v-else>{{ value }}</strong>
    <small>{{ caption }}</small>
  </article>
</template>

<style scoped lang="scss">
.metric {
  @include admin-card($space-5);
  @include stack($space-2);
  flex: 1 1 140px;
  min-width: 0;
  transition: border-color $duration-base $ease-out, box-shadow $duration-base $ease-out;

  @media (hover: hover) {
    &:hover {
      border-color: $border-strong;
      box-shadow: $shadow-sm;
    }
  }

  header {
    @include row($space-2);
    color: $text-body;
    font-size: $admin-text-sm;
    font-weight: $weight-semibold;
  }

  strong {
    margin-top: $space-1;
    color: $text-strong;
    font-family: $font-display;
    font-size: clamp(1.5rem, 2.6vw, 2.25rem);
    font-weight: $weight-black;
    line-height: 1.05;
    letter-spacing: $tracking-display;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  .value-skeleton {
    margin-top: $space-1;
  }

  small {
    color: $text-muted;
    font-size: $admin-text-xs;
  }

  @include from($bp-md) {
    flex-basis: 200px;
  }
}

.metric-icon {
  display: flex;
  width: 32px;
  height: 32px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-sm;
  font-size: $admin-text-sm;

  &.blue {
    background: $cyan-wash;
    color: $cyan-deep;
  }

  &.green {
    background: rgba($whatsapp, 0.14);
    color: #0d7a3c;
  }

  &.brand {
    background: $key-050;
    color: $key-700;
  }

  &.amber {
    background: $yellow-wash;
    color: $yellow-deep;
  }
}
</style>
