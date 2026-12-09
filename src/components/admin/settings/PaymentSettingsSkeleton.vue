<script setup lang="ts">
// Forma de la página de transferencias mientras carga: interruptor, cuentas y vista previa.
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import WhatsappPreviewSkeleton from './WhatsappPreviewSkeleton.vue'
</script>

<template>
  <div class="payments-skeleton" role="status" aria-busy="true" aria-label="Preparando la configuración de pagos">
    <div class="switch-card" aria-hidden="true">
      <div class="copy">
        <BaseSkeleton width="220px" height="20px" />
        <BaseSkeleton width="90%" height="14px" />
        <BaseSkeleton width="160px" height="11px" />
      </div>
      <BaseSkeleton width="56px" height="32px" radius="999px" />
    </div>

    <div class="workspace">
      <div class="accounts">
        <div class="section-head" aria-hidden="true">
          <BaseSkeleton width="170px" height="20px" />
          <BaseSkeleton width="90px" height="12px" />
        </div>
        <div class="account-list">
          <div v-for="n in 2" :key="n" class="account" aria-hidden="true">
            <div class="row">
              <BaseSkeleton width="48px" height="48px" />
              <div class="copy">
                <BaseSkeleton width="60%" height="16px" />
                <BaseSkeleton width="40%" height="12px" />
              </div>
              <BaseSkeleton width="56px" height="22px" radius="999px" />
            </div>
            <BaseSkeleton width="70%" height="24px" />
            <BaseSkeleton width="80%" height="13px" />
            <div class="row footer">
              <BaseSkeleton width="42px" height="24px" radius="999px" />
              <BaseSkeleton width="110px" height="12px" />
              <span class="spacer"></span>
              <BaseSkeleton width="40px" height="40px" />
              <BaseSkeleton width="40px" height="40px" />
            </div>
          </div>
        </div>
      </div>
      <WhatsappPreviewSkeleton />
    </div>
  </div>
</template>

<style scoped lang="scss">
.payments-skeleton {
  @include stack($space-6);
}

.switch-card {
  @include admin-card($space-5);
  @include row($space-4);
  border-left: 4px solid $key-200;
}

.copy {
  @include stack(8px);
  min-width: 0;
  flex: 1;
}

.workspace {
  @include stack($space-6);

  @include from($bp-lg) {
    flex-direction: row;
    align-items: flex-start;
  }
}

.accounts {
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

.account-list {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.account {
  @include admin-card($space-5);
  @include stack($space-3);
  flex: 1 1 280px;
  min-width: 0;
}

.row {
  @include row($space-3);
}

.footer {
  padding-top: $space-3;
  border-top: 1px solid $border-subtle;
}

.spacer {
  flex: 1;
}
</style>
