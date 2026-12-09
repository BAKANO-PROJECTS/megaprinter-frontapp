<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Misma forma que ProductCard: imagen de 220 px, disponibilidad, título,
// descripción, tres specs y el pie con precio, nota de precio y acciones.
</script>

<template>
  <div class="card-skeleton" aria-hidden="true">
    <BaseSkeleton height="220px" radius="0" />

    <div class="body">
      <BaseSkeleton width="70px" height="11px" radius="4px" />
      <BaseSkeleton width="75%" height="24px" radius="6px" />
      <BaseSkeleton variant="text" :lines="3" />

      <div class="specs">
        <div v-for="n in 3" :key="n" class="spec">
          <BaseSkeleton width="35%" height="10px" radius="4px" />
          <BaseSkeleton width="40%" height="10px" radius="4px" />
        </div>
      </div>

      <div class="footer">
        <div class="price">
          <BaseSkeleton width="64px" height="10px" radius="4px" />
          <BaseSkeleton width="110px" height="26px" radius="6px" />
          <BaseSkeleton width="150px" height="11px" radius="4px" />
        </div>
        <div class="actions">
          <BaseSkeleton width="72px" height="11px" radius="4px" />
          <BaseSkeleton width="116px" height="44px" radius="10px" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.card-skeleton {
  display: flex;
  flex: 1 1 300px;
  max-width: calc(50% - #{$space-3});
  flex-direction: column;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;
}

.body {
  @include stack($space-3);
  flex: 1;
  padding: $space-5;
}

.specs {
  display: flex;
  flex-direction: column;
  border-top: 1px solid $border-subtle;
}

.spec {
  display: flex;
  justify-content: space-between;
  gap: $space-3;
  padding-block: $space-2;
  border-bottom: 1px solid $border-subtle;
}

.footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: $space-3;
  margin-top: auto;
  padding-top: $space-2;
}

.price,
.actions {
  @include stack($space-2);
}

.actions {
  align-items: flex-end;
}

@include until($bp-sm) {
  .card-skeleton {
    max-width: none;
    flex-basis: 100%;
  }
}
</style>
