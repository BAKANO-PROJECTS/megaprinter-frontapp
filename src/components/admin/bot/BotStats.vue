<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import type { BotStats } from '@/services/bot'

// Las cinco cifras de las últimas 24 h. Mientras llegan, tarjetas fantasma del mismo tamaño.
defineProps<{ stats: BotStats | null; loading: boolean }>()
</script>

<template>
  <section class="stats" aria-label="Últimas 24 horas" :aria-busy="loading && !stats">
    <template v-if="loading && !stats">
      <article v-for="n in 5" :key="n" class="stat-skeleton">
        <BaseSkeleton width="34px" height="34px" radius="10px" />
        <BaseSkeleton width="56px" height="1.9rem" radius="6px" />
        <BaseSkeleton variant="text" :lines="2" width="88%" />
      </article>
    </template>
    <template v-else>
      <article>
        <span class="stat-icon"><i class="fa-solid fa-comments" aria-hidden="true"></i></span>
        <strong>{{ stats?.conversations ?? '—' }}</strong>
        <span>Conversaciones</span>
        <small>últimas 24 h</small>
      </article>
      <article>
        <span class="stat-icon"><i class="fa-solid fa-bolt" aria-hidden="true"></i></span>
        <strong>{{ stats?.messages ?? '—' }}</strong>
        <span>Mensajes atendidos</span>
        <small>responde en {{ stats ? (stats.avgResponseMs / 1000).toFixed(1) : '—' }} s</small>
      </article>
      <article class="ok">
        <span class="stat-icon"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i></span>
        <strong>{{ stats?.orders ?? '—' }}</strong>
        <span>Pedidos del bot</span>
        <small>${{ stats?.ordersTotal.toFixed(2) ?? '0.00' }}</small>
      </article>
      <article :class="{ warn: (stats?.toHuman ?? 0) > 0 }">
        <span class="stat-icon"><i class="fa-solid fa-headset" aria-hidden="true"></i></span>
        <strong>{{ stats?.toHuman ?? '—' }}</strong>
        <span>Pasaron a un asesor</span>
        <small>en 24 h</small>
      </article>
      <article :class="{ danger: (stats?.errors ?? 0) > 0 }">
        <span class="stat-icon"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i></span>
        <strong>{{ stats?.errors ?? '—' }}</strong>
        <span>Errores</span>
        <small>{{ stats?.errors ? 'revisa la actividad' : 'todo en orden' }}</small>
      </article>
    </template>
  </section>
</template>

<style scoped lang="scss">
// Móvil: franja deslizable (cinco tarjetas apiladas ocupaban dos pantallas).
.stats {
  display: flex;
  gap: $space-3;
  overflow-x: auto;
  margin-inline: calc(-1 * #{$space-4});
  padding: 2px $space-4 $space-1;
  scroll-padding-inline: $space-4;
  scroll-snap-type: x proximity;
  scrollbar-width: none;

  article {
    @include stack(2px);
    flex: 0 0 156px;
    scroll-snap-align: start;
    padding: $space-4 $space-5;
    border: 1px solid $border-subtle;
    border-radius: $radius-lg;
    background: $surface-card;
    box-shadow: $shadow-xs;

    > span:not(.stat-icon) {
      color: $text-strong;
      font-size: $admin-text-sm;
      font-weight: $weight-semibold;
    }

    strong {
      margin-top: $space-2;
      color: $text-strong;
      font-family: $font-display;
      font-size: 1.75rem;
      font-weight: $weight-black;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }

    small {
      color: $text-muted;
      font-size: $admin-text-xs;
    }

    &.ok .stat-icon {
      background: $success-100;
      color: $success-500;
    }

    &.warn {
      border-color: rgba($yellow-deep, 0.35);
      background: $yellow-wash;

      .stat-icon {
        background: $surface-card;
        color: $yellow-deep;
      }
    }

    &.danger {
      border-color: rgba($danger-500, 0.35);
      background: $danger-100;

      strong {
        color: $danger-500;
      }

      .stat-icon {
        background: $surface-card;
        color: $danger-500;
      }
    }
  }

  .stat-skeleton {
    gap: $space-2;
  }
}

.stat-icon {
  display: flex;
  width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  border-radius: $radius-md;
  background: $cyan-wash;
  color: $cyan-deep;
  font-size: $admin-text-sm;
}

@include from($bp-md) {
  .stats {
    flex-wrap: wrap;
    overflow: visible;
    margin-inline: 0;
    padding: 0;

    article {
      flex: 1 1 150px;
    }
  }
}
</style>
