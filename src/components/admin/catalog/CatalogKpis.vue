<script setup lang="ts">
import { computed } from 'vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import type { CatalogItem, Category } from '@/services/catalog'

/** Resumen del catálogo: publicaciones, visibles, borradores y categorías. */
const props = defineProps<{ items: CatalogItem[]; categories: Category[]; loading: boolean }>()

const kpis = computed(() => {
  const visible = props.items.filter((item) => item.active).length
  return [
    { label: 'Publicaciones', value: props.items.length, icon: 'fa-solid fa-layer-group', tone: '' },
    { label: 'Visibles en la tienda', value: visible, icon: 'fa-solid fa-eye', tone: 'ok' },
    { label: 'Borradores', value: props.items.length - visible, icon: 'fa-solid fa-eye-slash', tone: 'draft' },
    { label: 'Categorías', value: props.categories.length, icon: 'fa-solid fa-shapes', tone: '' },
  ]
})

// Esqueleto solo en la primera carga; un refresco con datos no los vuelve a mostrar.
const firstLoad = computed(() => props.loading && !props.items.length)
</script>

<template>
  <section class="kpis" data-admin-reveal aria-label="Resumen del catálogo" :aria-busy="firstLoad">
    <div v-for="kpi in kpis" :key="kpi.label" class="kpi" :class="kpi.tone">
      <span class="kpi-icon"><i :class="kpi.icon" aria-hidden="true"></i></span>
      <BaseSkeleton v-if="firstLoad" class="kpi-value" width="52px" height="31px" radius="6px" />
      <strong v-else>{{ kpi.value }}</strong>
      <span>{{ kpi.label }}</span>
    </div>
  </section>
</template>

<style scoped lang="scss">
// Móvil: franja deslizable; escritorio: una fila.
.kpis {
  display: flex;
  gap: $space-3;
  overflow-x: auto;
  margin-inline: calc(-1 * #{$space-4});
  padding: 2px $space-4 $space-1;
  scroll-padding-inline: $space-4;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}

.kpi {
  @include stack(2px);
  flex: 0 0 156px;
  padding: $space-4 $space-5;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
  box-shadow: $shadow-xs;
  scroll-snap-align: start;

  strong,
  .kpi-value {
    margin-top: $space-2;
  }

  strong {
    color: $text-strong;
    font-family: $font-display;
    font-size: 1.75rem;
    font-weight: $weight-black;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  > span:last-child {
    color: $text-body;
    font-size: $admin-text-sm;
  }

  &.ok .kpi-icon {
    background: $success-100;
    color: $success-500;
  }

  &.draft .kpi-icon {
    background: $yellow-wash;
    color: $yellow-deep;
  }
}

.kpi-icon {
  display: flex;
  width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  border-radius: $radius-md;
  background: $cyan-wash;
  color: $cyan-deep;
  font-size: $admin-text-sm;
}

@include from($bp-md) {
  .kpis {
    flex-wrap: wrap;
    overflow: visible;
    margin-inline: 0;
    padding: 0;
  }

  .kpi {
    flex: 1 1 150px;
  }
}
</style>
