<script setup lang="ts">
import type { TrackedOrder } from '@/services/orders'
import { date, money, statusText } from '@/components/orders/trackOrderHelpers'

// Búsqueda del pedido por código o correo, con la lista si hay varios.
defineProps<{ searching: boolean; error: string; results: TrackedOrder[] | null }>()
const query = defineModel<string>({ required: true })
const emit = defineEmits<{ submit: [] }>()
</script>

<template>
  <h1>¿Dónde está mi pedido?</h1>
  <p class="lead">Escribe tu código de pedido (por ejemplo <strong>MP-00012</strong>) o el correo con el que compraste.</p>
  <form class="search" @submit.prevent="emit('submit')">
    <label class="visually-hidden" for="track-query">Código o correo</label>
    <input id="track-query" v-model="query" autocomplete="email" placeholder="MP-00012 o tu@correo.com" required />
    <button type="submit" :disabled="searching">
      <i :class="searching ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-magnifying-glass'" aria-hidden="true"></i>
      Buscar
    </button>
  </form>
  <p v-if="error" class="notice error" role="alert"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{{ error }}</p>

  <ul v-if="results && results.length > 1" class="results">
    <li v-for="item in results" :key="item.token">
      <router-link :to="{ name: 'TrackOrder', params: { token: item.token } }">
        <strong>{{ item.orderNumber }}</strong>
        <span>{{ date(item.createdAt) }} · {{ money(item.totalAmount) }}</span>
        <em>{{ statusText(item) }}</em>
        <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </router-link>
    </li>
  </ul>
</template>

<style scoped lang="scss">
h1 {
  font-size: $text-title;
}

.lead {
  @include body-text($text-body, $text-body-md);
}

.search {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;

  input {
    @include input-base;
    flex: 1 1 220px;
    min-width: 0;
  }

  button {
    @include button-primary;
    flex: 0 0 auto;
  }
}

.notice.error {
  @include row($space-2, flex-start);
  padding: $space-3;
  border: 1px solid rgba($danger, 0.35);
  border-radius: $radius-sm;
  background: $danger-wash;
  color: $danger;
  font-size: $text-caption;
}

.results {
  @include stack($space-2);

  a {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: $space-1 $space-3;
    min-height: 44px;
    padding: $space-3 $space-4;
    border: 1px solid $border-strong;
    border-radius: $radius-md;
    color: $text-strong;
    @include focus-ring;

    &:hover {
      border-color: $cyan;
      background: $brand-100;
    }

    span {
      color: $text-muted;
      font-size: $text-caption;
    }

    em {
      flex: 1;
      font-size: $text-caption;
      font-style: normal;
      text-align: right;
    }
  }
}
</style>
