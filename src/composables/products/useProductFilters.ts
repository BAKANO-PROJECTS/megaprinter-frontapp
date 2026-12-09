import { computed, ref, watch, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { CatalogItem } from '@/services/catalog'
import { categoriesFrom, categoryIcon } from '@/config/categories'

const matchesSearch = (product: CatalogItem, query: string) => {
  if (!query) return true
  const haystack = [
    product.name,
    product.description,
    product.category.name,
    ...(product.specifications ?? []).map((spec) => `${spec.label} ${spec.value}`),
  ]
    .join(' ')
    .toLocaleLowerCase()
  return query.split(/\s+/).every((term) => haystack.includes(term))
}

/**
 * Búsqueda y filtro por categoría de la tienda. Lee `?q=` y `?category=` de la
 * URL (los usa el buscador de la portada) y agrupa el resultado por categoría.
 */
export function useProductFilters(products: Ref<CatalogItem[]>, loading: Ref<boolean>) {
  const route = useRoute()
  const router = useRouter()
  const search = ref('')
  const category = ref('all')

  // Los filtros salen de las categorías que realmente tienen productos: antes
  // estaban escritos a mano (Laptops y Monitores) y cualquier categoría nueva
  // creada desde el panel quedaba invisible en la tienda.
  const filters = computed(() => [
    { label: 'Todo el catálogo', value: 'all', icon: 'fa-solid fa-border-all' },
    ...categoriesFrom(products.value).map((item) => ({
      label: item.name,
      value: item.slug,
      icon: categoryIcon(item.slug),
    })),
  ])

  const filteredProducts = computed(() => {
    const query = search.value.trim().toLocaleLowerCase()
    return products.value.filter(
      (product) =>
        (category.value === 'all' || product.category.slug === category.value) &&
        matchesSearch(product, query),
    )
  })

  /**
   * Con un solo tipo de producto una lista plana bastaba; con impresoras,
   * cámaras, laptops y monitores juntos la tienda se agrupa por categoría, cada
   * grupo ordenado por precio para comparar de un vistazo.
   */
  const groups = computed(() =>
    categoriesFrom(filteredProducts.value).map((item) => ({
      category: item,
      items: filteredProducts.value
        .filter((product) => product.category.slug === item.slug)
        .sort((a, b) => a.price - b.price),
    })),
  )

  const hasFilters = computed(() => !!search.value.trim() || category.value !== 'all')

  const applyRouteFilters = () => {
    search.value = typeof route.query.q === 'string' ? route.query.q : ''
    category.value = typeof route.query.category === 'string' ? route.query.category : 'all'
  }

  const clearFilters = () => {
    search.value = ''
    category.value = 'all'
    if (route.query.q || route.query.category) router.replace({ query: {} })
  }

  watch(() => route.query, applyRouteFilters, { immediate: true })

  // Si la URL pide una categoría que no existe (o que quedó sin productos) se
  // vuelve a "todo" en vez de mostrar una tienda vacía.
  watch([products, filters], () => {
    if (!loading.value && !filters.value.some((filter) => filter.value === category.value)) {
      category.value = 'all'
    }
  })

  return { search, category, filters, filteredProducts, groups, hasFilters, clearFilters }
}
