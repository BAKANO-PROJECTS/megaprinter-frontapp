<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

/** Forma de CatalogItemRow mientras carga: miniatura, insignias, título, descripción, precio y acciones. */
</script>

<template>
  <div class="row-skeleton" aria-hidden="true">
    <span class="thumb"><BaseSkeleton height="100%" radius="10px" /></span>
    <div class="copy">
      <span class="badges">
        <BaseSkeleton width="92px" height="20px" radius="999px" />
        <BaseSkeleton width="64px" height="20px" radius="999px" />
        <BaseSkeleton width="74px" height="20px" radius="999px" />
      </span>
      <BaseSkeleton width="58%" height="16px" radius="5px" />
      <BaseSkeleton variant="text" :lines="2" height="12px" />
    </div>
    <div class="pricing">
      <BaseSkeleton width="84px" height="22px" radius="6px" />
      <BaseSkeleton width="60px" height="12px" radius="4px" />
    </div>
    <div class="actions">
      <span v-for="n in 3" :key="n" class="action"><BaseSkeleton height="44px" radius="10px" /></span>
      <BaseSkeleton width="44px" height="44px" radius="10px" />
    </div>
  </div>
</template>

<style scoped lang="scss">
// Mismas medidas que CatalogItemRow para que nada salte al llegar los datos.
.row-skeleton {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: $space-3 $space-4;
  padding: $space-4 $space-5;
  border-top: 1px solid $border-subtle;

  &:first-child {
    border-top: 0;
  }
}

.thumb {
  display: flex;
  width: 72px;
  height: 72px;
  flex: none;
}

.copy {
  @include stack(6px);
  min-width: 0;
  flex: 1 1 200px;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pricing {
  @include stack(6px);
  flex: 0 0 auto;
}

.actions {
  display: flex;
  width: 100%;
  gap: $space-2;

  .action {
    flex: 1 1 auto;
  }
}

@include from($bp-md) {
  .row-skeleton {
    flex-wrap: nowrap;
    align-items: center;
    gap: $space-5;
  }

  .thumb {
    width: 88px;
    height: 88px;
  }

  .pricing {
    width: 120px;
    align-items: flex-end;
  }

  .actions {
    width: auto;

    .action {
      width: 44px;
      flex: none;

      &:first-child {
        width: 96px;
      }
    }
  }
}

@include from($bp-xl) {
  .actions {
    min-width: 330px;

    .action,
    .action:first-child {
      width: auto;
      flex: 1 1 auto;
    }
  }
}
</style>
