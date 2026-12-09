<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

/** Forma de TicketCard mientras carga: número y tiempo, cliente, chips de color, pedido y pie. */
defineProps<{ chips?: number }>()
</script>

<template>
  <div class="card-skeleton" aria-hidden="true">
    <span class="top">
      <BaseSkeleton width="74px" height="12px" radius="4px" />
      <BaseSkeleton width="48px" height="11px" radius="4px" />
    </span>
    <BaseSkeleton width="62%" height="16px" radius="5px" />
    <span class="chips">
      <BaseSkeleton v-for="n in chips ?? 2" :key="n" :width="n === 1 ? '72px' : '96px'" height="22px" radius="999px" />
    </span>
    <BaseSkeleton variant="text" :lines="2" height="12px" />
    <span class="foot">
      <BaseSkeleton width="92px" height="22px" radius="999px" />
      <BaseSkeleton width="56px" height="12px" radius="4px" />
    </span>
  </div>
</template>

<style scoped lang="scss">
.card-skeleton {
  @include stack($space-2);
  flex: none;
  width: 100%;
  padding: $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;
  box-shadow: $shadow-xs;
}

.top,
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: $space-1;
}

.foot {
  padding-top: $space-2;
  border-top: 1px solid $border-subtle;
}
</style>
