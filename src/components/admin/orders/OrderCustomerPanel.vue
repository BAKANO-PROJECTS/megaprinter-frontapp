<script setup lang="ts">
import OrderPanel from '@/components/admin/orders/OrderPanel.vue'
import type { Order } from '@/services/orders'
import { chatLink, formatDate, fromBot, phoneLink } from '@/components/admin/orderHelpers'

defineProps<{ order: Order }>()
</script>

<template>
  <OrderPanel icon="fa-solid fa-user" title="Cliente">
    <dl class="facts">
      <div>
        <dt>Correo</dt>
        <dd><a :href="`mailto:${order.customerEmail}`">{{ order.customerEmail }}</a></dd>
      </div>
      <div>
        <dt>Teléfono</dt>
        <dd><a :href="phoneLink(order.customerPhone)">{{ order.customerPhone }}</a></dd>
      </div>
      <div class="wide">
        <dt>Dirección</dt>
        <dd>{{ order.address || 'Sin dirección' }}</dd>
      </div>
      <div>
        <dt>Creado</dt>
        <dd>{{ formatDate(order.createdAt) }}</dd>
      </div>
      <div>
        <dt>Actualizado</dt>
        <dd>{{ formatDate(order.updatedAt) }}</dd>
      </div>
    </dl>

    <div class="contact-actions">
      <a :href="chatLink(order)" target="_blank" rel="noopener" class="chat">
        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Abrir chat con el cliente
      </a>
      <router-link
        v-if="fromBot(order) && order.whatsappPhone"
        :to="{ name: 'AdminBot', query: { phone: order.whatsappPhone } }"
        class="bot-link"
      >
        <i class="fa-solid fa-robot" aria-hidden="true"></i> Ver conversación del bot
      </router-link>
    </div>
  </OrderPanel>
</template>

<style scoped lang="scss">
.facts {
  display: flex;
  flex-wrap: wrap;
  gap: $space-4 $space-5;

  > div {
    @include stack(4px);
    flex: 1 1 140px;
    min-width: 0;

    &.wide {
      flex-basis: 100%;
    }
  }

  dt {
    @include admin-label($text-muted);
  }

  dd {
    color: $text-strong;
    font-size: $admin-text-md;
    overflow-wrap: anywhere;

    a {
      color: $cyan-dark;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

.contact-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.chat {
  @include button-whatsapp;
}

.bot-link {
  @include button-secondary;
}
</style>
