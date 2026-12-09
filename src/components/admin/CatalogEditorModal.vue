<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppModal from '@/components/ui/AppModal.vue'
import CatalogEditorForm from '@/components/CatalogEditorForm.vue'
import CatalogEditorPreview from '@/components/admin/catalog/CatalogEditorPreview.vue'
import CatalogEditorSkeleton from '@/components/admin/catalog/CatalogEditorSkeleton.vue'
import type { CatalogItem, CatalogPayload, Category } from '@/services/catalog'
import type { EditorMode } from '@/composables/catalog/useCatalogAdmin'
import { useDialogStore } from '@/stores/dialog'

export type { EditorMode }

const props = defineProps<{
  open: boolean
  mode: EditorMode
  /** Publicación de origen al editar o duplicar. */
  source: CatalogItem | null
  categories: Category[]
  saving: boolean
  /** Categorías aún en camino: se muestra el esqueleto del editor. */
  loading?: boolean
}>()

const emit = defineEmits<{ save: [payload: CatalogPayload]; close: [] }>()

const dialog = useDialogStore()

const emptyForm = (): Required<CatalogPayload> => ({
  name: '',
  description: '',
  price: 0,
  originalPrice: null,
  imageUrl: '',
  kind: 'product',
  active: true,
  category: '',
  specifications: [],
})

const fromItem = (item: CatalogItem, duplicate: boolean): Required<CatalogPayload> => ({
  name: duplicate ? `${item.name} (copia)` : item.name,
  description: item.description,
  price: item.price,
  originalPrice: item.originalPrice ?? null,
  imageUrl: item.imageUrl,
  kind: item.kind,
  active: duplicate ? false : item.active,
  category: item.category?._id ?? '',
  specifications: (item.specifications ?? []).map((spec) => ({ ...spec })),
})

const form = ref<Required<CatalogPayload>>(emptyForm())
let snapshot = JSON.stringify(form.value)

// Cada apertura parte de un formulario limpio y guarda una foto para detectar
// cambios sin guardar al cerrar.
watch(
  () => props.open,
  (open) => {
    if (!open) return
    form.value = props.source ? fromItem(props.source, props.mode === 'duplicate') : emptyForm()
    snapshot = JSON.stringify(form.value)
  },
  { immediate: true },
)

const isDirty = computed(() => JSON.stringify(form.value) !== snapshot)

const title = computed(() =>
  props.mode === 'edit' ? 'Ajusta los detalles' : props.mode === 'duplicate' ? 'Duplicar publicación' : 'Crear producto o servicio',
)
const eyebrow = computed(() =>
  props.mode === 'edit' ? 'Modo edición' : props.mode === 'duplicate' ? 'Nueva copia' : 'Nueva publicación',
)

const priceError = computed(() => {
  const original = Number(form.value.originalPrice)
  if (!form.value.originalPrice || !Number.isFinite(original)) return ''
  return original <= Number(form.value.price) ? 'El precio anterior debe ser mayor al precio actual.' : ''
})

const canSave = computed(
  () =>
    !props.saving &&
    !!form.value.name.trim() &&
    !!form.value.description.trim() &&
    !!form.value.category &&
    Number(form.value.price) >= 0 &&
    !priceError.value,
)

const submit = () => {
  if (!canSave.value) return
  emit('save', {
    ...form.value,
    name: form.value.name.trim(),
    description: form.value.description.trim(),
    price: Number(form.value.price),
    // Un campo numérico vacío llega como '' o null: ambos significan "sin oferta".
    originalPrice: form.value.originalPrice ? Number(form.value.originalPrice) : null,
    specifications: form.value.specifications.filter((spec) => spec.label.trim() && spec.value.trim()),
  })
}

const requestClose = async () => {
  if (props.saving) return
  if (isDirty.value) {
    const discard = await dialog.confirm({
      title: '¿Descartar cambios?',
      message: 'Hay cambios sin guardar en esta publicación. Si cierras ahora se perderán.',
      confirmLabel: 'Descartar',
      cancelLabel: 'Seguir editando',
      tone: 'warning',
    })
    if (!discard) return
  }
  emit('close')
}
</script>

<template>
  <AppModal :open="open" :title="title" :eyebrow="eyebrow" size="xl" :dismissible="!saving" @close="requestClose">
    <CatalogEditorSkeleton v-if="loading" />
    <form v-else :id="`catalog-editor-${mode}`" class="editor" @submit.prevent="submit">
      <div class="fields">
        <CatalogEditorForm v-model:form="form" :categories="categories" />
      </div>

      <CatalogEditorPreview :form="form" :categories="categories" :price-error="priceError" />
    </form>

    <template #footer>
      <button type="button" class="secondary" :disabled="saving" @click="requestClose">Cancelar</button>
      <button type="submit" :form="`catalog-editor-${mode}`" class="primary" :disabled="!canSave || loading">
        <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'" aria-hidden="true"></i>
        {{ saving ? 'Guardando…' : mode === 'edit' ? 'Guardar cambios' : form.active ? 'Publicar ahora' : 'Guardar borrador' }}
      </button>
    </template>
  </AppModal>
</template>

<style scoped lang="scss">
.editor {
  @include stack($space-6);
}

.fields {
  flex: 1;
  min-width: 0;
}

.primary {
  @include button-primary;
}

.secondary {
  @include button-secondary;
}

@include from($bp-md) {
  .editor {
    flex-direction: row;
    align-items: flex-start;
    gap: $space-8;
  }
}
</style>
