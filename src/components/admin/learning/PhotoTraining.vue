<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import PhotoCard from './PhotoCard.vue'
import PhotoCardSkeleton from './PhotoCardSkeleton.vue'
import PhotoPickerModal from './PhotoPickerModal.vue'
import { correctPhoto, getPhotos, type PhotoMatch, type PhotoProduct } from '@/services/learning'
import { errorMessage } from '@/services/http'
import { useDialogStore } from '@/stores/dialog'

/**
 * La vista de Mila: fotos de productos que mandan los clientes y lo que la IA
 * reconoció. Confirmar o corregir aquí la entrena para la siguiente foto.
 */

const emit = defineEmits<{ notice: [text: string] }>()
const dialog = useDialogStore()

const loading = ref(true)
const loadError = ref('')
const photos = ref<PhotoMatch[]>([])
const products = ref<PhotoProduct[]>([])
const filter = ref<'revisar' | 'aprendidas' | 'todas'>('revisar')
const picking = ref<PhotoMatch | null>(null)
const saving = ref(false)

const FILTERS = [
  { value: 'revisar', label: 'Por revisar' },
  { value: 'aprendidas', label: 'Aprendidas' },
  { value: 'todas', label: 'Todas' },
] as const

const byId = computed(() => new Map(products.value.map((product) => [product._id, product])))
const learned = (photo: PhotoMatch) => photo.status === 'confirmada' || photo.status === 'corregida'
const visible = computed(() =>
  photos.value.filter((photo) => (filter.value === 'todas' ? true : filter.value === 'aprendidas' ? learned(photo) : photo.status === 'sugerida')),
)
const countFor = (value: (typeof FILTERS)[number]['value']) =>
  value === 'todas' ? photos.value.length : photos.value.filter((photo) => (value === 'aprendidas' ? learned(photo) : photo.status === 'sugerida')).length

const productName = (id: string | null | undefined) => (id ? byId.value.get(String(id))?.name ?? 'Producto eliminado' : '')

const load = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const data = await getPhotos()
    photos.value = data.photos
    products.value = data.products
  } catch (caught) {
    loadError.value = errorMessage(caught, 'No pudimos cargar las fotos.')
  } finally {
    loading.value = false
  }
}

const replace = (updated: PhotoMatch) => {
  photos.value = photos.value.map((photo) => (photo._id === updated._id ? updated : photo))
}

const save = async (productId: string | null) => {
  if (!picking.value) return
  saving.value = true
  try {
    replace(await correctPhoto(picking.value._id, { productId }))
    picking.value = null
    emit('notice', 'Listo: la vista ya usa esta foto como ejemplo.')
  } catch (caught) {
    await dialog.notify({ title: 'No se pudo guardar', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
  } finally {
    saving.value = false
  }
}

const discard = async (photo: PhotoMatch) => {
  const confirmed = await dialog.confirm({
    title: '¿Descartar esta foto?',
    message: 'No se usará para entrenar la vista. Úsalo con fotos que no son de un producto.',
    confirmLabel: 'Descartar',
    tone: 'danger',
    icon: 'fa-solid fa-ban',
  })
  if (!confirmed) return
  try {
    replace(await correctPhoto(photo._id, { status: 'descartada' }))
  } catch (caught) {
    await dialog.notify({ title: 'No se pudo descartar', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
  }
}

onMounted(load)
</script>

<template>
  <section class="photos">
    <header class="section-head">
      <div>
        <h2>La vista de Mila</h2>
        <p class="muted">Fotos de productos que mandaron los clientes. Dile cuál era y la próxima foto parecida la reconoce mejor.</p>
      </div>
    </header>

    <div class="tabs" role="tablist">
      <button
        v-for="item in FILTERS"
        :key="item.value"
        type="button"
        role="tab"
        class="tab"
        :class="{ on: filter === item.value }"
        :aria-selected="filter === item.value"
        @click="filter = item.value"
      >
        {{ item.label }} <span class="tab-count">{{ countFor(item.value) }}</span>
      </button>
    </div>

    <PhotoCardSkeleton v-if="loading" />
    <StatePanel v-else-if="loadError" kind="error" title="No pudimos cargar las fotos" :message="loadError" @retry="load" />
    <StatePanel
      v-else-if="!visible.length && filter === 'revisar'"
      title="Sin fotos por revisar"
      message="Cuando un cliente mande la foto de un producto, aparece aquí."
      icon="fa-regular fa-image"
      :action-label="photos.length ? 'Ver todas' : ''"
      @retry="filter = 'todas'"
    />
    <StatePanel
      v-else-if="!visible.length"
      title="Nada por aquí"
      message="No hay fotos en este grupo."
      icon="fa-regular fa-image"
      action-label="Ver por revisar"
      @retry="filter = 'revisar'"
    />

    <div v-else class="grid">
      <PhotoCard
        v-for="photo in visible"
        :key="photo._id"
        :photo="photo"
        :product-name="productName"
        @pick="picking = $event"
        @discard="discard"
      />
    </div>

    <PhotoPickerModal :open="!!picking" :photo="picking" :products="products" :saving="saving" @close="picking = null" @confirm="save" />
  </section>
</template>

<style scoped lang="scss">
.photos {
  @include stack($space-4);
}

.section-head {
  h2 {
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
  }
}

.muted {
  color: $text-muted;
  font-size: $admin-text-md;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.tab {
  @include button-secondary;

  &.on {
    border-color: $cyan-deep;
    color: $cyan-deep;
  }
}

.tab-count {
  @include mono-data(inherit, $admin-text-xs);
  margin-left: $space-1;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}
</style>
