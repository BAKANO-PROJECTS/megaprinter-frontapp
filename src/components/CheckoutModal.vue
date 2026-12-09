<script setup lang="ts">
import { CARD_SURCHARGE_LABEL, cardTotal } from '@/config/payments'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useScrollLock } from '@/composables/useScrollLock'

const cartStore = useCartStore()
const router = useRouter()

const isOpen = computed(() => cartStore.isCheckoutOpen)
useScrollLock(isOpen)

const close = () => cartStore.setCheckoutOpen(false)

// Si al pulsar "Comprar" ya había otros equipos en el carrito, se avisa: sin
// esto el cliente veía un total que no correspondía al producto que eligió.
const justAdded = computed(() => cartStore.items.find((item) => item.id === cartStore.lastAddedId))
const otherItemsCount = computed(() =>
  cartStore.items
    .filter((item) => item.id !== cartStore.lastAddedId)
    .reduce((sum, item) => sum + item.quantity, 0),
)
const showMixedNotice = computed(() => !!justAdded.value && otherItemsCount.value > 0)

const keepOnlyJustAdded = () => {
  if (justAdded.value) cartStore.keepOnly(justAdded.value.id)
}

const openPayment = () => {
  cartStore.setCheckoutOpen(false)
  cartStore.setPaymentOpen(true)
}

const goToCatalog = () => {
  close()
  router.push('/products')
}
</script>

<template>
  <transition name="drawer">
    <div v-if="cartStore.isCheckoutOpen" class="cart-layer" @click.self="close" @keydown.esc="close">
      <aside class="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrito de compra">
        <header class="drawer-header">
          <div>
            <p class="eyebrow">Megaprinter</p>
            <h2>Tu selección</h2>
          </div>
          <button class="icon-button" type="button" aria-label="Cerrar carrito" @click="close">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </header>

        <div v-if="!cartStore.isEmpty" class="drawer-content">
          <section v-if="showMixedNotice" class="mixed-notice" role="status">
            <p>
              Agregaste <strong>{{ justAdded?.name }}</strong>. Tu carrito también tiene
              {{ otherItemsCount }} producto{{ otherItemsCount === 1 ? '' : 's' }} que elegiste
              antes y se suma{{ otherItemsCount === 1 ? '' : 'n' }} al total.
            </p>
            <button type="button" @click="keepOnlyJustAdded">
              Comprar solo este producto
            </button>
          </section>

          <div class="cart-list">
            <article
              v-for="item in cartStore.items"
              :key="item.id"
              class="cart-item"
              :class="{ 'is-new': showMixedNotice && item.id === cartStore.lastAddedId }"
            >
              <div class="item-mark" aria-hidden="true">
                <img v-if="item.image" :src="item.image" alt="" loading="lazy" />
                <i v-else class="fa-solid fa-cube"></i>
              </div>

              <div class="item-copy">
                <h3>{{ item.name }}</h3>
                <span>${{ item.price.toFixed(2) }} c/u</span>
              </div>

              <div class="quantity">
                <button
                  type="button"
                  aria-label="Reducir cantidad"
                  @click="cartStore.updateQuantity(item.id, item.quantity - 1)"
                >
                  −
                </button>
                <strong>{{ item.quantity }}</strong>
                <button
                  type="button"
                  aria-label="Aumentar cantidad"
                  @click="cartStore.updateQuantity(item.id, item.quantity + 1)"
                >
                  +
                </button>
              </div>

              <button
                class="remove"
                type="button"
                aria-label="Eliminar producto"
                @click="cartStore.removeItem(item.id)"
              >
                <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
              </button>
            </article>
          </div>

          <section class="summary">
            <div><span>Productos</span><strong>{{ cartStore.totalItems }}</strong></div>
            <div class="total"><span>Total en efectivo o transferencia</span><strong>${{ cartStore.totalAmount.toFixed(2) }}</strong></div>
            <div class="card-total">
              <span><i class="fa-regular fa-credit-card" aria-hidden="true"></i> Con tarjeta (+{{ CARD_SURCHARGE_LABEL }})</span>
              <strong>${{ cardTotal(cartStore.totalAmount).toFixed(2) }}</strong>
            </div>
          </section>

          <footer class="drawer-footer">
            <button class="checkout" type="button" @click="openPayment">
              <span>Continuar al pago</span>
              <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
            <p class="secure-note">
              <i class="fa-solid fa-lock" aria-hidden="true"></i>
              Pago seguro con Payphone o cierre por WhatsApp
            </p>
          </footer>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i></div>
          <h3>Aún no has elegido nada</h3>
          <p>Explora nuestros equipos y servicios para comenzar.</p>
          <button type="button" @click="goToCatalog">Explorar catálogo</button>
        </div>
      </aside>
    </div>
  </transition>
</template>

<style scoped lang="scss" src="./CheckoutModal.scss"></style>
