<script setup lang="ts">
import type { PhotoMatch, PhotoProduct } from '@/services/learning'

// Paso 2 del selector: la foto del cliente junto al producto elegido, antes de confirmar.
defineProps<{ photo: PhotoMatch; chosen?: PhotoProduct; aiWasRight: boolean }>()

const money = (value: number) => `$${value.toFixed(2)}`
</script>

<template>
  <section class="review">
    <div class="pair">
      <div class="pair-side">
        <span class="label">Foto del cliente</span>
        <img v-if="photo.imageUrl" :src="photo.imageUrl" alt="Foto que mandó el cliente" />
      </div>
      <i class="fa-solid fa-arrow-right pair-arrow" aria-hidden="true"></i>
      <div class="pair-side">
        <span class="label">Era</span>
        <img v-if="chosen?.imageUrl" :src="chosen.imageUrl" :alt="chosen.name" />
        <div v-else class="no-image"><i class="fa-solid fa-ban" aria-hidden="true"></i></div>
      </div>
    </div>
    <p class="verdict">
      <strong>{{ chosen ? chosen.name : 'No está en el catálogo' }}</strong>
      <span v-if="chosen">{{ money(chosen.price) }}</span>
    </p>
    <p class="hint" :class="{ ok: aiWasRight }">
      <i :class="aiWasRight ? 'fa-solid fa-circle-check' : 'fa-solid fa-graduation-cap'" aria-hidden="true"></i>
      {{ aiWasRight ? 'La IA acertó: lo refuerza para la próxima.' : 'La IA se equivocó: desde la próxima foto parecida usará esta respuesta.' }}
    </p>
  </section>
</template>

<style scoped lang="scss">
.review {
  @include stack($space-4);
}

.label {
  @include admin-label($text-muted);
}

.pair {
  display: flex;
  align-items: center;
  gap: $space-3;
}

.pair-side {
  @include stack($space-2);
  min-width: 0;
  flex: 1;

  img,
  .no-image {
    width: 100%;
    aspect-ratio: 1;
    border: 1px solid $border-subtle;
    border-radius: $radius-md;
    background: $surface-sunken;
    object-fit: contain;
  }
}

.no-image {
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
  font-size: 1.5rem;
}

.pair-arrow {
  flex: none;
  color: $cyan-deep;
}

.verdict {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: $space-2;
  color: $text-strong;
  font-size: $admin-text-lg;

  span {
    @include mono-data($text-body, $admin-text-md);
  }
}

.hint {
  display: flex;
  align-items: flex-start;
  gap: $space-2;
  padding: $space-3;
  border-radius: $radius-md;
  background: $surface-sunken;
  color: $text-body;
  font-size: $admin-text-sm;

  &.ok {
    background: $ok-wash;
    color: $ok;
  }
}
</style>
