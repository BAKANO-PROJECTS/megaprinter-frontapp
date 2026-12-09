<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Misma forma que ServiceRow: índice, miniatura, textos y bloque de precio.
</script>

<template>
  <div class="service-skeleton" aria-hidden="true">
    <BaseSkeleton tone="dark" width="18px" height="12px" radius="4px" />
    <span class="thumb"><BaseSkeleton tone="dark" width="100%" height="100%" radius="inherit" /></span>
    <div class="copy">
      <BaseSkeleton tone="dark" width="90px" height="11px" radius="4px" />
      <BaseSkeleton tone="dark" width="65%" height="22px" radius="6px" />
      <BaseSkeleton tone="dark" variant="text" :lines="2" />
    </div>
    <div class="action">
      <BaseSkeleton tone="dark" width="96px" height="14px" radius="4px" />
      <BaseSkeleton tone="dark" width="120px" height="44px" radius="10px" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.service-skeleton {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-4;
  padding-block: $space-5;
  border-bottom: 1px solid $border-on-dark;
}

.thumb {
  display: flex;
  width: 68px;
  height: 68px;
  flex: none;
  overflow: hidden;
  border-radius: $radius-pill;
}

.copy {
  @include stack($space-2);
  min-width: 180px;
  flex: 1;
}

.action {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: $space-4;
}

@include from($bp-md) {
  .service-skeleton {
    flex-wrap: nowrap;
    gap: $space-8;
  }

  .thumb {
    width: 110px;
    height: 110px;
    border-radius: $radius-md;
  }

  .action {
    width: 150px;
    flex-direction: column;
    align-items: flex-end;
    gap: $space-3;
  }
}
</style>
