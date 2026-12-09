<script setup lang="ts">
// Filas de la lista de usuarios o técnicos mientras carga: avatar, nombre, datos y acciones.
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

withDefaults(
  defineProps<{
    rows?: number
    /** `icon`: un botón de solo ícono (usuarios). `buttons`: dos botones con texto (técnicos). */
    actions?: 'icon' | 'buttons'
    label?: string
  }>(),
  { rows: 4, actions: 'icon', label: 'Preparando la lista' },
)
</script>

<template>
  <ul class="member-skeleton" role="status" aria-busy="true" :aria-label="label">
    <li v-for="n in rows" :key="n" :class="`actions-${actions}`" aria-hidden="true">
      <BaseSkeleton variant="circle" width="44px" />
      <div class="copy">
        <BaseSkeleton :width="n % 2 ? '58%' : '44%'" height="16px" />
        <BaseSkeleton :width="n % 2 ? '72%' : '64%'" height="12px" />
      </div>
      <div class="side">
        <template v-if="actions === 'icon'">
          <BaseSkeleton class="date" width="96px" height="12px" />
          <BaseSkeleton width="40px" height="40px" />
        </template>
        <template v-else>
          <BaseSkeleton class="action" width="96px" height="40px" />
          <BaseSkeleton class="action" width="120px" height="40px" />
        </template>
      </div>
    </li>
  </ul>
</template>

<style scoped lang="scss">
.member-skeleton {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: $space-3;
    padding: $space-4 $space-5;
    border-bottom: 1px solid $border-subtle;

    &:last-child {
      border-bottom: 0;
    }
  }
}

.copy {
  @include stack(8px);
  min-width: 0;
  flex: 1 1 180px;
}

.side {
  @include row($space-2);
  flex: none;
}

.side .date {
  display: none;
}

// En el celular las acciones de técnicos bajan a su propia fila.
.actions-buttons .side {
  flex: 1 1 100%;

  .action {
    flex: 1;
  }
}

@include from($bp-sm) {
  .side .date {
    display: block;
  }

  .actions-buttons .side {
    flex: none;

    .action {
      flex: none;
    }
  }
}
</style>
