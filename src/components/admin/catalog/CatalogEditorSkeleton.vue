<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

/** Forma del editor de publicaciones mientras llegan las categorías: campos a la izquierda, vista previa a la derecha. */
</script>

<template>
  <div class="editor-skeleton" aria-busy="true" aria-label="Preparando el editor">
    <div class="fields">
      <div v-for="n in 2" :key="`f${n}`" class="field">
        <BaseSkeleton width="110px" height="11px" radius="4px" />
        <BaseSkeleton :height="n === 1 ? '46px' : '96px'" radius="10px" />
      </div>
      <div v-for="n in 2" :key="`r${n}`" class="field-row">
        <div v-for="m in 2" :key="m" class="field">
          <BaseSkeleton width="90px" height="11px" radius="4px" />
          <BaseSkeleton height="46px" radius="10px" />
        </div>
      </div>
      <BaseSkeleton height="124px" radius="10px" />
      <BaseSkeleton height="120px" radius="10px" />
    </div>

    <div class="preview">
      <BaseSkeleton width="160px" height="11px" radius="4px" />
      <div class="card">
        <BaseSkeleton height="180px" radius="0" />
        <div class="card-body">
          <BaseSkeleton width="70px" height="11px" radius="4px" />
          <BaseSkeleton width="80%" height="20px" radius="5px" />
          <BaseSkeleton variant="text" :lines="3" height="12px" />
          <BaseSkeleton width="96px" height="24px" radius="6px" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
// Mismas medidas que CatalogEditorModal + CatalogEditorPreview.
.editor-skeleton {
  @include stack($space-6);
}

.fields {
  @include stack($space-4);
  flex: 1;
  min-width: 0;
}

.field {
  @include stack($space-2);
  flex: 1;
  min-width: 0;
}

.field-row {
  @include stack($space-4);
}

.preview {
  @include stack($space-3);
}

.card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;
}

.card-body {
  @include stack($space-2);
  padding: $space-4;
}

@include from($bp-md) {
  .editor-skeleton {
    flex-direction: row;
    align-items: flex-start;
    gap: $space-8;
  }

  .field-row {
    flex-direction: row;
  }

  .preview {
    width: 300px;
    flex: none;
  }
}
</style>
