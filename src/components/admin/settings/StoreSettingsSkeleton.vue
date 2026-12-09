<script setup lang="ts">
// Forma de la página de sucursales mientras carga: ciudad, sucursales y vista previa.
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import FieldSkeleton from './FieldSkeleton.vue'
import WhatsappPreviewSkeleton from './WhatsappPreviewSkeleton.vue'
</script>

<template>
  <div class="store-skeleton" role="status" aria-busy="true" aria-label="Preparando las sucursales">
    <div class="card">
      <FieldSkeleton label-width="60px" />
    </div>

    <div class="workspace">
      <div class="branches">
        <div class="section-head" aria-hidden="true">
          <BaseSkeleton width="120px" height="20px" />
          <BaseSkeleton width="90px" height="12px" />
        </div>
        <div v-for="n in 2" :key="n" class="card branch">
          <div class="row">
            <FieldSkeleton label-width="60px" />
            <BaseSkeleton width="56px" height="22px" radius="999px" />
          </div>
          <FieldSkeleton label-width="80px" />
          <FieldSkeleton label-width="140px" />
          <div class="hours" aria-hidden="true">
            <BaseSkeleton width="70px" height="12px" />
            <div class="row">
              <BaseSkeleton height="48px" radius="6px" />
              <BaseSkeleton height="48px" radius="6px" />
              <BaseSkeleton width="44px" height="44px" />
            </div>
          </div>
          <div class="row footer" aria-hidden="true">
            <BaseSkeleton width="42px" height="24px" radius="999px" />
            <BaseSkeleton width="90px" height="12px" />
            <span class="spacer"></span>
            <BaseSkeleton width="44px" height="44px" />
          </div>
        </div>
      </div>
      <WhatsappPreviewSkeleton />
    </div>
  </div>
</template>

<style scoped lang="scss">
.store-skeleton {
  @include stack($space-6);
}

.card {
  @include admin-card($space-5);
}

.branch {
  @include stack($space-4);
}

.workspace {
  @include stack($space-6);

  @include from($bp-lg) {
    flex-direction: row;
    align-items: flex-start;
  }
}

.branches {
  @include stack($space-3);
  min-width: 0;
  flex: 1;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.row {
  display: flex;
  align-items: flex-end;
  gap: $space-3;
}

.hours {
  @include stack($space-2);
}

.footer {
  align-items: center;
  padding-top: $space-3;
  border-top: 1px solid $border-subtle;
}

.spacer {
  flex: 1;
}
</style>
