<script setup lang="ts">
import AppSelect, { type SelectOption } from '@/components/ui/AppSelect.vue'

// Buscador libre y filtro de categoría de la tienda. Las categorías salen del
// catálogo y pueden crecer desde el panel, por eso van en un AppSelect con buscador.
defineProps<{ filters: SelectOption[] }>()

const search = defineModel<string>('search', { required: true })
const category = defineModel<string>('category', { required: true })

const pickCategory = (value: string | number | null) => {
  category.value = value === null ? 'all' : String(value)
}
</script>

<template>
  <section class="controls" aria-label="Filtrar catálogo">
    <label class="search">
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <span class="visually-hidden">Buscar en el catálogo</span>
      <input v-model="search" type="search" placeholder="Busca por modelo, marca o característica" />
    </label>
    <div class="category">
      <AppSelect
        :model-value="category"
        :options="filters"
        icon="fa-solid fa-layer-group"
        aria-label="Categoría"
        searchable
        search-placeholder="Buscar categoría…"
        @update:model-value="pickCategory"
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.controls {
  @include stack($space-4);
  padding: $space-5 $gutter;
  border-bottom: 1px solid $border-subtle;
  background: $surface-card;
}

.search {
  @include row($space-3);
  min-height: 44px;
  padding: $space-3 $space-4;
  border: 1px solid $border-strong;
  border-radius: $radius-sm;
  color: $brand-600;
  transition: border-color $duration-base $ease-out, box-shadow $duration-base $ease-out;

  &:focus-within {
    border-color: $brand-500;
    box-shadow: 0 0 0 3px rgba(32, 148, 210, 0.16);
  }

  input {
    width: 100%;
    border: 0;
    background: transparent;
    color: $text-strong;
    font: inherit;
    // 16 px en móvil para que iOS no haga zoom al enfocar.
    font-size: 1rem;
    outline: none;

    &::placeholder {
      color: $text-muted;
    }
  }
}

.category {
  width: 100%;
}

@include from($bp-md) {
  .controls {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .search {
    min-width: 380px;

    input {
      font-size: $text-body-md;
    }
  }

  .category {
    width: 280px;
    flex: none;
  }
}
</style>
