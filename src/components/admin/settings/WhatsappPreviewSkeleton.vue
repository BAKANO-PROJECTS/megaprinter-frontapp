<script setup lang="ts">
// Forma de la vista previa de WhatsApp mientras cargan los datos.
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
</script>

<template>
  <div class="preview-skeleton" aria-hidden="true">
    <div class="head">
      <BaseSkeleton variant="circle" width="36px" />
      <div class="head-copy">
        <BaseSkeleton width="90px" height="14px" />
        <BaseSkeleton width="200px" height="11px" />
      </div>
    </div>
    <div class="chat">
      <BaseSkeleton width="82%" height="120px" radius="10px" />
    </div>
    <div class="hint">
      <BaseSkeleton variant="text" :lines="2" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.preview-skeleton {
  @include admin-card(0);
  overflow: hidden;

  @include from($bp-lg) {
    width: 360px;
    flex: none;
  }
}

.head {
  @include row($space-3);
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;
}

.head-copy {
  @include stack(6px);
  min-width: 0;
  flex: 1;
}

.chat {
  padding: $space-5;
  background: $surface-page;
}

.hint {
  padding: $space-4 $space-5;
}
</style>
