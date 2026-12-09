<script setup lang="ts">
import type { PhotoProduct } from '@/services/learning'

// Una opción del selector visual de productos (radio con foto). Sin producto = "No está en el catálogo".
const props = withDefaults(defineProps<{ product?: PhotoProduct | null; note?: string }>(), { product: null, note: '' })
const selected = defineModel<string>({ required: true })

const value = () => props.product?._id ?? 'none'
const money = (amount: number) => `$${amount.toFixed(2)}`
</script>

<template>
  <label class="option" :class="{ on: selected === value(), none: !product }">
    <input v-model="selected" type="radio" name="photo-product" :value="value()" />
    <template v-if="product">
      <img v-if="product.imageUrl" :src="product.imageUrl" alt="" loading="lazy" />
      <span class="option-text">
        <span class="name">{{ product.name }}</span>
        <span class="meta">{{ product.category }} · {{ money(product.price) }}{{ note }}</span>
      </span>
    </template>
    <template v-else>
      <span class="none-icon"><i class="fa-solid fa-ban" aria-hidden="true"></i></span>
      <span class="option-text">
        <span class="name">No está en el catálogo</span>
        <span class="meta">La IA aprende a no inventar un parecido</span>
      </span>
    </template>
    <i class="fa-solid fa-circle-check tick" aria-hidden="true"></i>
  </label>
</template>

<style scoped lang="scss">
.option {
  display: flex;
  min-height: 64px;
  align-items: center;
  gap: $space-3;
  padding: $space-2 $space-3;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;
  cursor: pointer;
  transition: border-color $duration-base $ease-out, background $duration-base $ease-out;

  input {
    @include visually-hidden;
  }

  img,
  .none-icon {
    width: 48px;
    height: 48px;
    flex: none;
    border-radius: $radius-sm;
    background: $surface-sunken;
    object-fit: contain;
  }

  .none-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    color: $text-muted;
  }

  &:has(input:focus-visible) {
    box-shadow: 0 0 0 3px rgba(0, 163, 224, 0.25);
  }

  &.on {
    border-color: $cyan-deep;
    background: rgba(0, 163, 224, 0.06);

    .tick {
      opacity: 1;
      transform: scale(1);
    }
  }
}

.option-text {
  @include stack($space-1);
  min-width: 0;
  flex: 1;
}

.name {
  overflow: hidden;
  color: $text-strong;
  font-size: $admin-text-md;
  font-weight: $weight-bold;
  text-overflow: ellipsis;
}

.meta {
  @include mono-data($text-muted, $admin-text-xs);
}

.tick {
  flex: none;
  color: $cyan-deep;
  font-size: 1.25rem;
  opacity: 0;
  transform: scale(0.6);
  transition: opacity $duration-base $ease-out, transform $duration-base $ease-out;

  @include reduced-motion {
    transition: none;
  }
}
</style>
