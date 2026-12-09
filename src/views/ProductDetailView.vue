<script setup lang="ts">
import PriceMethodNote from '@/components/pricing/PriceMethodNote.vue'
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '@/components/Navbar.vue'
import FooterSection from '@/components/FooterSection.vue'
import CheckoutModal from '@/components/CheckoutModal.vue'
import ProductMedia from '@/components/ProductMedia.vue'
import { getCatalog, type CatalogItem } from '@/services/catalog'
import { useCartStore } from '@/stores/cart'
import { whatsappLink } from '@/config/brand'

const route = useRoute()
const cartStore = useCartStore()

const products = ref<CatalogItem[]>([])
const loading = ref(true)

const product = computed(() =>
  products.value.find((item) => (item.slug || item._id) === route.params.slug),
)

const consultLink = computed(() =>
  whatsappLink(
    `Hola Megaprinter, deseo información para comprar: ${product.value?.name ?? ''}. Precio publicado: $${
      product.value?.price.toFixed(2) ?? ''
    }.`,
  ),
)

const buyNow = () => {
  if (!product.value) return
  cartStore.addItem({
    id: product.value._id,
    name: product.value.name,
    price: product.value.price,
    image: product.value.imageUrl,
  })
}

onMounted(async () => {
  try {
    products.value = await getCatalog('product')
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="product-page">
    <Navbar />

    <main v-if="loading" id="contenido" class="state-panel">
      <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
      <p>Cargando producto…</p>
    </main>

    <main v-else-if="product" id="contenido" class="product-layout">
      <router-link to="/products" class="back">
        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Volver al catálogo
      </router-link>

      <section class="product-main">
        <div class="visual">
          <ProductMedia :product="product" />
          <span class="tag">{{ product.category.name }}</span>
        </div>

        <div class="summary">
          <p class="eyebrow">Equipo disponible para compra</p>
          <h1>{{ product.name }}</h1>
          <p class="description">{{ product.description }}</p>

          <div class="pricing">
            <small v-if="product.originalPrice">Precio anterior: ${{ product.originalPrice.toFixed(2) }}</small>
            <strong>${{ product.price.toFixed(2) }}</strong>
            <span>Precio final en USD</span>
            <PriceMethodNote :price="product.price" detailed />
          </div>

          <div class="purchase-actions">
            <button type="button" @click="buyNow">
              Comprar ahora <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
            <a :href="consultLink" target="_blank" rel="noopener">
              <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Consultar por WhatsApp
            </a>
          </div>

          <p class="assurance">
            <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
            Compra con atención local de Megaprinter. Te acompañamos antes y después de tu compra.
          </p>
        </div>
      </section>

      <section v-if="product.specifications?.length" class="details">
        <div>
          <p class="eyebrow">Especificaciones</p>
          <h2>Todo lo que necesitas saber.</h2>
        </div>
        <dl>
          <div v-for="spec in product.specifications" :key="spec.label">
            <dt>{{ spec.label }}</dt>
            <dd>{{ spec.value }}</dd>
          </div>
        </dl>
      </section>
    </main>

    <main v-else id="contenido" class="state-panel">
      <i class="fa-solid fa-box-open" aria-hidden="true"></i>
      <h1>Producto no encontrado</h1>
      <p>El equipo que buscas ya no está publicado o cambió de dirección.</p>
      <router-link to="/products">Ir al catálogo</router-link>
    </main>

    <FooterSection />
    <CheckoutModal />
  </div>
</template>

<style scoped lang="scss" src="./ProductDetailView.scss"></style>
