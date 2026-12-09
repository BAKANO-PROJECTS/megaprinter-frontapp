<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppModal from '@/components/ui/AppModal.vue'
import PhotoPickerReview from './PhotoPickerReview.vue'
import PhotoProductOption from './PhotoProductOption.vue'
import type { PhotoMatch, PhotoProduct } from '@/services/learning'

/**
 * Elegir y confirmar qué producto era la foto de un cliente. Dos pasos:
 * 1) buscar y marcar el producto (o "no está en el catálogo");
 * 2) ver la foto del cliente junto al producto elegido y confirmar.
 * Lo confirmado entra como ejemplo de la vista desde la siguiente foto.
 */

const props = defineProps<{ open: boolean; photo: PhotoMatch | null; products: PhotoProduct[]; saving: boolean }>()
const emit = defineEmits<{ close: []; confirm: [productId: string | null] }>()

/** "" = nada elegido; "none" = no está en el catálogo. */
const selected = ref('')
const query = ref('')
const step = ref<'pick' | 'confirm'>('pick')

watch(
  () => [props.open, props.photo?._id],
  () => {
    step.value = 'pick'
    query.value = ''
    selected.value = props.photo?.productId ?? (props.photo?.status === 'corregida' ? 'none' : '')
  },
)

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

const byId = computed(() => new Map(props.products.map((product) => [product._id, product])))
const suggested = computed(() => (props.photo?.suggestedIds ?? []).map((id) => byId.value.get(String(id))).filter((product): product is PhotoProduct => !!product))

const results = computed(() => {
  const words = plain(query.value).split(/\s+/).filter(Boolean)
  const suggestedIds = new Set(suggested.value.map((product) => product._id))
  const rest = props.products.filter((product) => !suggestedIds.has(product._id))
  if (!words.length) return rest
  return rest.filter((product) => {
    const haystack = plain(`${product.name} ${product.category}`)
    return words.every((word) => haystack.includes(word))
  })
})

const chosen = computed(() => (selected.value && selected.value !== 'none' ? byId.value.get(selected.value) : undefined))
const aiWasRight = computed(() => !!chosen.value && suggested.value[0]?._id === chosen.value._id)

const confirm = () => emit('confirm', selected.value === 'none' ? null : selected.value)
</script>

<template>
  <AppModal :open="open" eyebrow="Entrenar la vista" :title="step === 'pick' ? '¿Qué producto era?' : 'Confirma el producto'" size="lg" @close="emit('close')">
    <div v-if="photo" class="picker">
      <figure class="customer">
        <img v-if="photo.imageUrl" :src="photo.imageUrl" alt="Foto que mandó el cliente" loading="lazy" />
        <div v-else class="no-image"><i class="fa-regular fa-image" aria-hidden="true"></i></div>
        <figcaption>
          <span class="label">La IA vio</span>
          <strong>{{ photo.description || 'Sin descripción' }}</strong>
        </figcaption>
      </figure>

      <template v-if="step === 'pick'">
        <section v-if="suggested.length" class="group">
          <h3><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Lo que propuso la IA</h3>
          <PhotoProductOption
            v-for="(product, index) in suggested"
            :key="product._id"
            v-model="selected"
            :product="product"
            :note="index === 0 && photo.exactMatch ? ' · dijo que era este' : ''"
          />
        </section>

        <section class="group">
          <h3><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Buscar en el catálogo</h3>
          <label class="search">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input v-model="query" type="search" placeholder="Marca, modelo o categoría" aria-label="Buscar producto" />
          </label>
          <div class="results">
            <PhotoProductOption v-for="product in results.slice(0, 40)" :key="product._id" v-model="selected" :product="product" />
            <p v-if="!results.length" class="empty">Nada con “{{ query }}”.</p>
          </div>
          <PhotoProductOption v-model="selected" />
        </section>
      </template>

      <PhotoPickerReview v-else :photo="photo" :chosen="chosen" :ai-was-right="aiWasRight" />
    </div>

    <template #footer>
      <template v-if="step === 'pick'">
        <button type="button" class="secondary" @click="emit('close')">Cancelar</button>
        <button type="button" class="primary" :disabled="!selected" @click="step = 'confirm'">
          Continuar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </template>
      <template v-else>
        <button type="button" class="secondary" :disabled="saving" @click="step = 'pick'">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Cambiar
        </button>
        <button type="button" class="primary" :disabled="saving" @click="confirm">
          <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-check'" aria-hidden="true"></i>
          {{ saving ? 'Guardando…' : 'Sí, confirmar' }}
        </button>
      </template>
    </template>
  </AppModal>
</template>

<style scoped lang="scss">
.picker {
  @include stack($space-5);
}

.customer {
  display: flex;
  align-items: center;
  gap: $space-4;
  margin: 0;
  padding: $space-3;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-page;

  img,
  .no-image {
    width: 88px;
    height: 88px;
    flex: none;
    border-radius: $radius-sm;
    background: $surface-sunken;
    object-fit: cover;
  }

  figcaption {
    @include stack($space-1);
    min-width: 0;
    color: $text-strong;
    font-size: $admin-text-md;
  }
}

.no-image {
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
  font-size: 1.5rem;
}

.label {
  @include admin-label($text-muted);
}

.group {
  @include stack($space-2);

  h3 {
    display: flex;
    align-items: center;
    gap: $space-2;
    color: $text-strong;
    font-size: $admin-text-sm;
    font-weight: $weight-bold;
  }
}

.search {
  @include admin-search;
  min-width: 0;

  input {
    width: 100%;
    min-width: 0;
    flex: 1;
    border: 0;
    background: transparent;
    color: $text-strong;
    font-size: 16px;
    outline: none;
  }
}

.results {
  @include stack($space-2);
  @include scroll-area;
  max-height: 40vh;
}

.empty {
  color: $text-muted;
  font-size: $admin-text-sm;
}

.primary {
  @include button-primary;
  flex: 1;
  box-shadow: none;
}

.secondary {
  @include button-secondary;
  flex: 1;
}

@include from($bp-sm) {
  .customer img,
  .customer .no-image {
    width: 112px;
    height: 112px;
  }

  .primary,
  .secondary {
    flex: none;
  }
}
</style>
