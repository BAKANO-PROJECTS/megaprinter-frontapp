<script setup lang="ts">
import ProductCard from '@/components/ProductCard.vue'
import type { CatalogItem, Category } from '@/services/catalog'
import { categoryIcon } from '@/config/categories'

// Un bloque de la tienda: cabecera de la categoría y sus tarjetas.
defineProps<{ category: Category; items: CatalogItem[] }>()
const emit = defineEmits<{ buy: [product: CatalogItem] }>()
</script>

<template>
  <section class="group" :aria-labelledby="`group-${category.slug}`">
    <header class="group-head">
      <span class="group-icon"><i :class="categoryIcon(category.slug)" aria-hidden="true"></i></span>
      <h2 :id="`group-${category.slug}`">{{ category.name }}</h2>
      <span class="group-count">{{ items.length }}</span>
    </header>
    <div class="group-grid">
      <ProductCard
        v-for="product in items"
        :key="product._id"
        :product="product"
        @buy="emit('buy', $event)"
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.group {
  @include stack($space-5);
}

.group-head {
  display: flex;
  align-items: center;
  gap: $space-3;
  padding-bottom: $space-3;
  border-bottom: 1px solid $border-subtle;

  h2 {
    @include display-heading($text-heading);
  }
}

.group-icon {
  display: flex;
  width: 36px;
  height: 36px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-sm;
  background: $brand-100;
  color: $brand-600;
}

.group-count {
  @include badge($brand-700, $brand-100);
}

.group-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: $space-5;
}
</style>
