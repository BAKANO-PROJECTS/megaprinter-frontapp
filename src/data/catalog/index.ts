import type { CatalogItem } from '@/services/catalog'
import { laptopsFallback } from './laptops'
import { monitoresFallback } from './monitores'
import { camarasExteriorFallback } from './camaras-exterior'
import { camarasInteriorFallback } from './camaras-interior'
import { impresorasHogarFallback } from './impresoras-hogar'
import { impresorasNegocioFallback } from './impresoras-negocio'

/**
 * Catálogo de respaldo: se muestra solo cuando la API no responde. Es una copia
 * del catálogo de ofertas del backend (agosto 2026) con las fotos de Cloudinary.
 * Los `_id` son slugs, así que las fichas de detalle también funcionan sin API.
 */
export const catalogFallback: CatalogItem[] = [
  ...laptopsFallback,
  ...monitoresFallback,
  ...camarasExteriorFallback,
  ...camarasInteriorFallback,
  ...impresorasHogarFallback,
  ...impresorasNegocioFallback,
]
