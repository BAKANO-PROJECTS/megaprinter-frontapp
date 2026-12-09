<script setup lang="ts">
import CatalogInventory from '@/components/CatalogInventory.vue'
import CatalogEditorModal from '@/components/admin/CatalogEditorModal.vue'
import CategoryManager from '@/components/admin/CategoryManager.vue'
import CatalogKpis from '@/components/admin/catalog/CatalogKpis.vue'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useCatalogAdmin } from '@/composables/catalog/useCatalogAdmin'

useAdminEntrance()

const {
  categories,
  items,
  loading,
  error,
  saving,
  importing,
  busyId,
  notice,
  editorOpen,
  editorMode,
  editorSource,
  categoriesOpen,
  load,
  openEditor,
  save,
  toggleActive,
  removeItem,
  loadOffers,
} = useCatalogAdmin()
</script>

<template>
  <div class="catalog-admin">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-boxes-stacked" aria-hidden="true"></i> Gestión de catálogo</p>
        <h1>Productos y <em>servicios</em></h1>
        <p>Crea, edita, publica o retira publicaciones. Lo que guardes aparece de inmediato en el sitio.</p>
      </div>

      <div class="actions">
        <button class="secondary" type="button" :disabled="importing || loading" @click="loadOffers">
          <i :class="importing ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-file-arrow-up'" aria-hidden="true"></i>
          {{ importing ? 'Sincronizando…' : 'Cargar ofertas base' }}
        </button>
        <button class="secondary" type="button" :disabled="loading" @click="categoriesOpen = true">
          <i class="fa-solid fa-shapes" aria-hidden="true"></i> Categorías
        </button>
        <button class="primary" type="button" :disabled="loading" @click="openEditor('create')">
          <i class="fa-solid fa-plus" aria-hidden="true"></i> Nuevo producto
        </button>
      </div>
    </header>

    <CatalogKpis :items="items" :categories="categories" :loading="loading" />

    <p v-if="notice" class="notice ok" role="status">
      <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
      <span>{{ notice }}</span>
      <button type="button" aria-label="Cerrar aviso" @click="notice = ''">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </p>

    <CatalogInventory
      :items="items"
      :loading="loading"
      :error="error"
      :busy-id="busyId"
      @retry="load"
      @edit="openEditor('edit', $event)"
      @duplicate="openEditor('duplicate', $event)"
      @toggle="toggleActive"
      @remove="removeItem"
    />

    <CatalogEditorModal
      :open="editorOpen"
      :mode="editorMode"
      :source="editorSource"
      :categories="categories"
      :saving="saving"
      :loading="loading && !categories.length"
      @save="save"
      @close="editorOpen = false"
    />

    <CategoryManager
      :open="categoriesOpen"
      :categories="categories"
      :items="items"
      @close="categoriesOpen = false"
      @changed="load"
    />
  </div>
</template>

<style scoped lang="scss">
.catalog-admin {
  @include admin-page;
}

.page-header {
  @include admin-header;
  margin-bottom: 0;
}

.eyebrow {
  @include admin-eyebrow;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;

  button {
    flex: 1 1 auto;
  }
}

.primary {
  @include button-primary;
}

.secondary {
  @include button-secondary;
}

.notice {
  @include admin-notice;
  align-items: center;

  span {
    flex: 1;
  }

  button {
    display: flex;
    min-width: 44px;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    padding: $space-1;
    color: inherit;
    cursor: pointer;
    opacity: 0.7;
    @include focus-ring;

    &:hover {
      opacity: 1;
    }
  }
}

@include from($bp-md) {
  .actions {
    flex-wrap: nowrap;

    button {
      flex: none;
    }
  }
}
</style>
