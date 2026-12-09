<script setup lang="ts">
import Navbar from '@/components/Navbar.vue'
import FooterSection from '@/components/FooterSection.vue'
import CheckoutModal from '@/components/CheckoutModal.vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import CatalogHero from '@/components/products/CatalogHero.vue'
import CatalogControls from '@/components/products/CatalogControls.vue'
import ProductGroup from '@/components/products/ProductGroup.vue'
import ProductCardSkeleton from '@/components/products/ProductCardSkeleton.vue'
import type { CatalogItem } from '@/services/catalog'
import { useCatalogItems } from '@/composables/products/useCatalogItems'
import { useProductFilters } from '@/composables/products/useProductFilters'
import { useCartStore } from '@/stores/cart'
import { whatsappLink } from '@/config/brand'

const cartStore = useCartStore()
const { items: products, loading, error, load } = useCatalogItems('product')
const { search, category, filters, filteredProducts, groups, hasFilters, clearFilters } =
  useProductFilters(products, loading)

const advisoryLink = whatsappLink('Hola Megaprinter, quiero asesoría para elegir un equipo.')

const buyNow = (item: CatalogItem) =>
  cartStore.addItem({ id: item._id, name: item.name, price: item.price, image: item.imageUrl })
</script>

<template>
  <div class="products-page">
    <Navbar />

    <main id="contenido">
      <CatalogHero />

      <CatalogControls v-model:search="search" v-model:category="category" :filters="filters" />

      <div class="catalog-list" aria-live="polite" :aria-busy="loading">
        <!-- Esqueletos con la forma de las tarjetas: antes la vista quedaba en
             blanco hasta que la API respondía y parecía que estaba rota. -->
        <div v-if="loading" class="skeleton-grid">
          <ProductCardSkeleton v-for="n in 6" :key="`skeleton-${n}`" />
        </div>

        <StatePanel
          v-else-if="error"
          kind="error"
          title="No pudimos cargar el catálogo"
          :message="error"
          @retry="load"
        />

        <template v-else>
          <p v-if="filteredProducts.length" class="result-count">
            {{ filteredProducts.length }} {{ filteredProducts.length === 1 ? 'equipo' : 'equipos' }}
            <template v-if="search.trim()">para “{{ search.trim() }}”</template>
          </p>

          <ProductGroup
            v-for="group in groups"
            :key="group.category.slug"
            :category="group.category"
            :items="group.items"
            @buy="buyNow"
          />

          <StatePanel
            v-if="!filteredProducts.length"
            kind="empty"
            icon="fa-solid fa-box-open"
            title="No encontramos productos"
            message="Prueba otra búsqueda o escríbenos para ayudarte a elegir."
            :action-label="hasFilters ? 'Limpiar filtros' : ''"
            @retry="clearFilters"
          >
            <a class="advisory-link" :href="advisoryLink" target="_blank" rel="noopener">
              <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Consultar por WhatsApp
            </a>
          </StatePanel>
        </template>
      </div>
    </main>

    <FooterSection />
    <CheckoutModal />
  </div>
</template>

<style scoped lang="scss">
.products-page {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  background: $surface-page;
  color: $text-strong;
}

.catalog-list {
  @include container;
  @include stack($space-10);
  padding-block: $space-8 $space-20;
}

.result-count {
  @include mono-data($text-muted, $text-caption);
}

.skeleton-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: $space-5;
}

.advisory-link {
  @include button-primary;
  min-height: 44px;
  margin-top: $space-2;
}
</style>
