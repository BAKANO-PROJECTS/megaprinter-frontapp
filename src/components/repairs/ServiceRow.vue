<script setup lang="ts">
import type { CatalogItem } from '@/services/catalog'

defineProps<{ service: CatalogItem; index: number }>()
const emit = defineEmits<{ request: [service: CatalogItem] }>()
</script>

<template>
  <article class="service">
    <b class="index">{{ String(index + 1).padStart(2, '0') }}</b>

    <div class="thumb">
      <img v-if="service.imageUrl" :src="service.imageUrl" :alt="service.name" loading="lazy" />
      <i v-else class="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i>
    </div>

    <div class="service-copy">
      <span>{{ service.category.name }}</span>
      <h3>{{ service.name }}</h3>
      <p>{{ service.description }}</p>
    </div>

    <div class="service-action">
      <strong>Desde ${{ service.price.toFixed(2) }}</strong>
      <button type="button" @click="emit('request', service)">
        Solicitar <i class="fa-solid fa-plus" aria-hidden="true"></i>
      </button>
    </div>
  </article>
</template>

<style scoped lang="scss">
.service {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-4;
  padding-block: $space-5;
  border-bottom: 1px solid $border-on-dark;
}

.index {
  color: $brand-300;
  font-size: $text-eyebrow;
  font-weight: $weight-bold;
}

.thumb {
  display: flex;
  width: 68px;
  height: 68px;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: $radius-pill;
  background: $surface-dark-raised;
  color: $brand-300;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.service-copy {
  @include stack($space-2);
  min-width: 180px;
  flex: 1;

  > span {
    @include eyebrow($brand-300);
  }

  h3 {
    font-size: $text-heading;
  }

  p {
    @include body-text($text-on-dark-muted, $text-body-sm);
  }
}

.service-action {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: $space-4;

  strong {
    font-size: $text-body-sm;
  }

  button {
    @include button-on-dark;
  }
}

@include from($bp-md) {
  .service {
    flex-wrap: nowrap;
    gap: $space-8;
  }

  .thumb {
    width: 110px;
    height: 110px;
    border-radius: $radius-md;
  }

  .service-action {
    width: 150px;
    flex-direction: column;
    align-items: flex-end;
    gap: $space-3;
  }
}
</style>
