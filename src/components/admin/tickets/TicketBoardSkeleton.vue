<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import TicketCardSkeleton from './TicketCardSkeleton.vue'

/** Tablero en carga: mismas columnas que el real, con 3 o 4 tarjetas de esqueleto cada una. */
defineProps<{ columns: Array<{ value: string; label: string; icon: string }> }>()
</script>

<template>
  <section class="board" aria-busy="true" aria-label="Preparando el tablero de tickets">
    <div v-for="(column, index) in columns" :key="column.value" class="column" :class="column.value">
      <header class="column-head">
        <span><i :class="column.icon" aria-hidden="true"></i> {{ column.label }}</span>
        <BaseSkeleton width="28px" height="20px" radius="999px" />
      </header>
      <div class="cards">
        <TicketCardSkeleton v-for="n in index % 2 ? 3 : 4" :key="n" :chips="n % 2 ? 2 : 3" />
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
// Mismas medidas que .board y TicketColumn para que nada salte al llegar los datos.
.board {
  display: flex;
  align-items: flex-start;
  gap: $space-4;
  overflow-x: auto;
  padding: 2px 2px $space-4;
  scrollbar-width: thin;
}

.column {
  @include stack($space-3);
  flex: 0 0 min(86vw, 320px);
  padding: $space-3;
  border: 2px solid transparent;
  border-radius: $radius-lg;
  background: $surface-sunken;

  &.atencion {
    border-color: rgba($yellow-deep, 0.3);
    background: $yellow-wash;
  }
}

.column-head {
  @include row($space-2);
  justify-content: space-between;
  padding: $space-1 $space-2 0;
  color: $text-strong;
  font-size: $admin-text-md;
  font-weight: $weight-bold;

  span {
    @include row($space-2);
  }

  i {
    color: $text-muted;
  }
}

.cards {
  @include stack($space-2);
  padding: 2px;
}
</style>
