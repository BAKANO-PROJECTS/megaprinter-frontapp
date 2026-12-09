import { onMounted, ref } from 'vue'
import { getCatalog, type CatalogItem } from '@/services/catalog'
import { errorMessage } from '@/services/http'

/**
 * Carga pública del catálogo (productos o servicios) con los tres estados que
 * pinta la vista: cargando (skeletons), error (con reintentar) y datos.
 */
export function useCatalogItems(kind: 'product' | 'service') {
  const items = ref<CatalogItem[]>([])
  const loading = ref(true)
  const error = ref('')

  const load = async () => {
    loading.value = true
    error.value = ''
    try {
      items.value = await getCatalog(kind)
    } catch (cause) {
      error.value = errorMessage(cause, 'No pudimos cargar el catálogo. Intenta de nuevo.')
    } finally {
      loading.value = false
    }
  }

  onMounted(load)

  return { items, loading, error, load }
}
