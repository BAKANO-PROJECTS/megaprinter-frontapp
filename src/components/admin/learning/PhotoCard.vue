<script setup lang="ts">
import type { PhotoMatch, PhotoStatus } from '@/services/learning'

// Una foto que mandó un cliente, lo que reconoció la IA y las acciones para entrenarla.
const props = defineProps<{ photo: PhotoMatch; productName: (id: string | null | undefined) => string }>()
const emit = defineEmits<{ pick: [photo: PhotoMatch]; discard: [photo: PhotoMatch] }>()

const STATUS_LABEL: Record<PhotoStatus, string> = {
  sugerida: 'Por revisar',
  confirmada: 'La eligió el cliente',
  corregida: 'Corregida por el equipo',
  descartada: 'Descartada',
}

const learned = () => props.photo.status === 'confirmada' || props.photo.status === 'corregida'
const when = (date: string) =>
  new Date(date).toLocaleString('es-EC', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Guayaquil' })
</script>

<template>
  <article class="photo" :class="photo.status">
    <button type="button" class="thumb" :aria-label="`Entrenar con la foto: ${photo.description}`" @click="emit('pick', photo)">
      <img v-if="photo.imageUrl" :src="photo.imageUrl" alt="" loading="lazy" />
      <i v-else class="fa-regular fa-image" aria-hidden="true"></i>
      <span class="status">{{ STATUS_LABEL[photo.status] }}</span>
    </button>
    <div class="body">
      <p class="desc">{{ photo.description || 'Sin descripción' }}</p>
      <p v-if="learned()" class="answer">
        <i class="fa-solid fa-check" aria-hidden="true"></i>
        {{ photo.productId ? productName(photo.productId) : 'No está en el catálogo' }}
      </p>
      <p v-else-if="photo.suggestedIds.length" class="answer guess">
        <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> {{ productName(photo.suggestedIds[0]) }}
      </p>
      <p class="meta">{{ when(photo.createdAt) }}{{ photo.confirmedBy ? ` · ${photo.confirmedBy}` : '' }}</p>
      <div class="actions">
        <button type="button" class="small primary-small" @click="emit('pick', photo)">
          <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i> {{ learned() ? 'Cambiar' : '¿Cuál era?' }}
        </button>
        <button
          v-if="photo.status !== 'descartada'"
          type="button"
          class="icon"
          aria-label="Descartar foto"
          title="Descartar"
          @click="emit('discard', photo)"
        >
          <i class="fa-solid fa-ban" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.photo {
  @include admin-card(0);
  display: flex;
  min-width: 0;
  flex: 1 1 100%;
  overflow: hidden;

  &.descartada {
    opacity: 0.6;
  }
}

.thumb {
  position: relative;
  display: flex;
  width: 112px;
  flex: none;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: $surface-sunken;
  color: $text-muted;
  cursor: pointer;
  @include focus-ring;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.status {
  position: absolute;
  right: $space-1;
  bottom: $space-1;
  left: $space-1;
  padding: 2px $space-1;
  border-radius: $radius-sm;
  background: rgba($key-900, 0.72);
  color: #fff;
  font-size: 11px;
  text-align: center;

  .confirmada &,
  .corregida & {
    background: $ok;
  }
}

.body {
  @include stack($space-1);
  min-width: 0;
  flex: 1;
  padding: $space-3;
}

.desc {
  color: $text-strong;
  font-size: $admin-text-md;
  font-weight: $weight-bold;
}

.answer {
  display: flex;
  align-items: baseline;
  gap: $space-1;
  color: $ok;
  font-size: $admin-text-sm;

  &.guess {
    color: $text-body;
  }
}

.meta {
  @include mono-data($text-muted, $admin-text-xs);
}

.actions {
  display: flex;
  align-items: center;
  gap: $space-2;
  margin-top: auto;
  padding-top: $space-2;
}

.small {
  @include button-secondary;
}

.primary-small {
  border-color: $cyan-deep;
  color: $cyan-deep;
}

.icon {
  @include button-ghost($text-muted);
  width: 44px;
  height: 44px;
  flex: none;
  padding: 0;
  margin-left: auto;
}

@include from($bp-md) {
  .photo {
    flex: 1 1 calc(50% - #{$space-3});
    max-width: calc(50% - #{$space-3} / 2);
  }
}
</style>
