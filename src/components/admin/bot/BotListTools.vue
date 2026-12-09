<script setup lang="ts">
import { BOT_FILTERS, type BotFilter } from '@/composables/bot/useBotConversations'

// Buscador y filtros rápidos encima de la lista de conversaciones.
const search = defineModel<string>('search', { required: true })
const filter = defineModel<BotFilter>('filter', { required: true })
</script>

<template>
  <div class="list-tools">
    <label class="search">
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <span class="visually-hidden">Buscar conversación</span>
      <input v-model="search" type="search" placeholder="Teléfono, nombre o MP-…" />
    </label>
    <div class="filters" role="group" aria-label="Filtrar conversaciones">
      <button
        v-for="item in BOT_FILTERS"
        :key="item.value"
        type="button"
        :class="{ active: filter === item.value }"
        :aria-pressed="filter === item.value"
        @click="filter = item.value"
      >
        <i v-if="item.icon" :class="item.icon" aria-hidden="true"></i>
        {{ item.label }}
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.list-tools {
  @include stack($space-3);
  padding: $space-4;
  border-bottom: 1px solid $border-subtle;
  background: $surface-card;
}

.search {
  @include admin-search;
}

.filters {
  display: flex;
  gap: $space-2;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;

  button {
    @include admin-pill;
    flex: none;
    gap: 6px;
    min-height: 44px;
    padding: 4px 12px;
  }
}

@include from($bp-md) {
  .filters button {
    min-height: 34px;
  }
}
</style>
