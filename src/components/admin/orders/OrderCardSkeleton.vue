<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma de una fila de OrderCard mientras carga la lista de pedidos.
</script>

<template>
  <div class="card-skeleton" aria-hidden="true">
    <BaseSkeleton width="44px" height="44px" radius="10px" />

    <div class="body">
      <div class="top">
        <div class="identity">
          <BaseSkeleton width="180px" height="18px" />
          <BaseSkeleton width="220px" height="12px" />
        </div>
        <BaseSkeleton width="96px" height="24px" radius="999px" />
      </div>
      <div class="products">
        <BaseSkeleton width="140px" height="28px" radius="8px" />
        <BaseSkeleton width="110px" height="28px" radius="8px" />
      </div>
      <div class="contact">
        <BaseSkeleton width="190px" height="12px" />
        <BaseSkeleton width="120px" height="12px" />
        <BaseSkeleton width="150px" height="12px" />
      </div>
    </div>

    <div class="side">
      <BaseSkeleton width="90px" height="24px" class="total" />
      <BaseSkeleton height="40px" radius="10px" />
      <div class="actions">
        <BaseSkeleton height="40px" radius="10px" />
        <BaseSkeleton width="84px" height="40px" radius="10px" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.card-skeleton {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3 $space-4;
  padding: $space-5 $space-4;
  border-bottom: 1px solid $border-subtle;

  &:last-child {
    border-bottom: 0;
  }
}

.body {
  @include stack($space-3);
  flex: 1 1 240px;
  min-width: 0;
}

.top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: $space-2;
}

.identity {
  @include stack(6px);
  flex: 1 1 160px;
  min-width: 0;
}

.products {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.contact {
  @include stack($space-2);
}

.side {
  @include stack($space-3);
  width: 100%;
  padding-top: $space-4;
  border-top: 1px dashed $border-subtle;
}

.actions {
  display: flex;
  gap: $space-2;
}

@include from($bp-md) {
  .card-skeleton {
    flex-wrap: nowrap;
    gap: $space-5;
    padding: $space-5 $space-6;
  }

  .contact {
    flex-direction: row;
    flex-wrap: wrap;
    gap: $space-2 $space-5;
  }

  .side {
    width: 240px;
    flex: none;
    padding-top: 0;
    padding-left: $space-5;
    border-top: 0;
    border-left: 1px solid $border-subtle;
  }

  .total {
    align-self: flex-end;
  }
}
</style>
