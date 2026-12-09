<script setup lang="ts">
import { computed } from 'vue'
import type { CatalogPayload, Category } from '@/services/catalog'
import { categoryIcon, discountPercent } from '@/config/categories'

/** Vista previa en vivo de la publicación tal como se verá en la tienda. */
const props = defineProps<{ form: Required<CatalogPayload>; categories: Category[]; priceError: string }>()

const categoryName = computed(() => props.categories.find((category) => category._id === props.form.category) ?? null)
const previewDiscount = computed(() => discountPercent(Number(props.form.price) || 0, props.form.originalPrice))
const previewIcon = computed(() => categoryIcon(categoryName.value?.slug ?? ''))
const specs = computed(() => props.form.specifications.filter((spec) => spec.label && spec.value).slice(0, 3))
</script>

<template>
  <aside class="preview" aria-label="Vista previa de la publicación">
    <p class="preview-label"><i class="fa-solid fa-eye" aria-hidden="true"></i> Así se verá en la tienda</p>

    <article class="preview-card" :class="{ draft: !form.active }">
      <div class="preview-media">
        <img v-if="form.imageUrl" :src="form.imageUrl" :alt="form.name || 'Vista previa'" />
        <div v-else class="placeholder"><i :class="previewIcon" aria-hidden="true"></i></div>
        <span v-if="categoryName" class="tag">{{ categoryName.name }}</span>
        <span v-if="previewDiscount" class="discount">-{{ previewDiscount }}%</span>
      </div>
      <div class="preview-body">
        <p class="availability">
          <span class="dot" aria-hidden="true"></span>{{ form.active ? 'En stock' : 'Borrador' }}
        </p>
        <h3>{{ form.name || 'Nombre del producto' }}</h3>
        <p class="description">{{ form.description || 'La descripción aparecerá aquí.' }}</p>
        <ul v-if="specs.length" class="specs">
          <li v-for="(spec, index) in specs" :key="index">
            <span>{{ spec.label }}</span><strong>{{ spec.value }}</strong>
          </li>
        </ul>
        <div class="price">
          <small v-if="form.originalPrice && !priceError">Antes ${{ Number(form.originalPrice).toFixed(0) }}</small>
          <strong>${{ (Number(form.price) || 0).toFixed(2) }}</strong>
        </div>
      </div>
    </article>
  </aside>
</template>

<style scoped lang="scss">
.preview {
  @include stack($space-3);
}

.preview-label {
  @include admin-eyebrow;
}

.preview-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;
  box-shadow: $shadow-sm;

  &.draft {
    border-style: dashed;
  }
}

.preview-media {
  position: relative;
  height: 180px;
  overflow: hidden;
  background: linear-gradient(150deg, $ink-050, $brand-100);

  img {
    width: 100%;
    height: 100%;
    padding: 7%;
    object-fit: contain;
    mix-blend-mode: multiply;
  }

  .placeholder {
    display: flex;
    height: 100%;
    align-items: center;
    justify-content: center;
    color: $brand-700;
    font-size: 2.5rem;
    opacity: 0.65;
  }

  .tag {
    @include admin-badge($brand-700, rgba(255, 255, 255, 0.92));
    position: absolute;
    top: $space-3;
    left: $space-3;
    box-shadow: $shadow-xs;
  }

  .discount {
    @include admin-badge($white, $accent-500);
    position: absolute;
    top: $space-3;
    right: $space-3;
    box-shadow: $shadow-xs;
  }
}

.preview-body {
  @include stack($space-2);
  padding: $space-4;

  h3 {
    @include display-heading($text-subheading, $width-normal);
    overflow-wrap: anywhere;
  }
}

.availability {
  @include admin-eyebrow($ok);

  .dot {
    width: 6px;
    height: 6px;
    border-radius: $radius-pill;
    background: $ok;
  }

  .draft & {
    color: $warning-500;

    .dot {
      background: $warning-500;
    }
  }
}

.description {
  @include body-text($text-body, $admin-text-sm);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}

.specs {
  display: flex;
  flex-direction: column;
  border-top: 1px solid $border-subtle;

  li {
    display: flex;
    justify-content: space-between;
    gap: $space-3;
    padding-block: $space-1;
    border-bottom: 1px solid $border-subtle;
    @include mono-data($text-muted, $admin-text-xs);
  }

  strong {
    color: $text-strong;
    font-weight: $weight-medium;
    text-align: right;
  }
}

.price {
  @include stack(2px);
  padding-top: $space-2;

  small {
    @include mono-data($text-muted, $admin-text-xs);
    text-decoration: line-through;
  }

  strong {
    @include price(1.25rem);
  }
}

@include from($bp-md) {
  .preview {
    position: sticky;
    top: 0;
    width: 300px;
    flex: none;
  }
}
</style>
