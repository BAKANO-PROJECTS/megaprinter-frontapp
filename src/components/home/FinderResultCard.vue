<script setup lang="ts">
import ProductMedia from '@/components/ProductMedia.vue'
import type { CatalogItem } from '@/services/catalog'

// Destacado del buscador de la portada: miniatura, categoría, nombre y precio.
defineProps<{ product: CatalogItem }>()
</script>

<template>
  <router-link :to="`/productos/${product.slug || product._id}`" class="result-card">
    <div class="result-media"><ProductMedia :product="product" /></div>
    <div class="result-copy">
      <span class="result-cat">{{ product.category.name }}</span>
      <strong>{{ product.name }}</strong>
      <span class="result-price">${{ product.price.toFixed(0) }}</span>
    </div>
    <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
  </router-link>
</template>

<style scoped lang="scss">
.result-card {
  display: flex;
  flex: 1 1 260px;
  align-items: center;
  gap: $space-4;
  padding: $space-3;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;
  transition: border-color $duration-base $ease-out, transform $duration-base $ease-out;
  @include focus-ring;

  &:hover {
    border-color: $cyan;
    transform: translateY(-2px);

    > i {
      transform: translateX(3px);
      color: $cyan;
    }
  }

  > i {
    flex: none;
    color: $key-300;
    font-size: $text-caption;
    transition: transform $duration-base $ease-out, color $duration-base $ease-out;
  }
}

.result-media {
  width: 72px;
  height: 60px;
  flex: none;
  overflow: hidden;
  border-radius: $radius-xs;
}

.result-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;

  strong {
    @include truncate;
    color: $text-strong;
    font-size: $text-body-sm;
    font-weight: $weight-semibold;
  }
}

.result-cat {
  @include mono-data($cyan-deep, $text-eyebrow);
  text-transform: uppercase;
  letter-spacing: $tracking-eyebrow;
}

.result-price {
  @include price(1rem, $text-strong);
}
</style>
