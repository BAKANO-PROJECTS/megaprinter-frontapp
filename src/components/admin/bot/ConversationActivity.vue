<script setup lang="ts">
import type { BotTurn } from '@/components/admin/bot/botTurns'
import { endpointMeta, routeMeta, stageMeta, timeOf, whatsappHtml } from '@/components/admin/bot/botLabels'

// Lo que decidió el bot en cada mensaje: /brain, el flujo que respondió y la respuesta.
defineProps<{ turns: BotTurn[] }>()
</script>

<template>
  <ol class="activity" role="tabpanel">
    <li v-if="!turns.length" class="empty">Sin actividad registrada.</li>
    <li v-for="turn in turns" :key="turn.id" class="turn" :class="{ failed: turn.result?.kind === 'error' }">
      <div class="turn-head">
        <time>{{ timeOf(turn.at) }}</time>
        <span class="said"><i class="fa-solid fa-user" aria-hidden="true"></i> {{ turn.message || '(sin texto)' }}</span>
      </div>
      <div class="steps">
        <span v-if="turn.decision" class="step">
          <small><i :class="endpointMeta('brain').icon" aria-hidden="true"></i> {{ endpointMeta('brain').label }} decidió</small>
          <strong :class="routeMeta(turn.decision.route).tone">
            <i :class="routeMeta(turn.decision.route).icon" aria-hidden="true"></i> {{ routeMeta(turn.decision.route).label }}
          </strong>
          <em>{{ turn.decision.decision }} · {{ turn.decision.durationMs }} ms</em>
        </span>
        <span v-if="turn.decision && turn.result" class="arrow" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>
        <span v-if="turn.result && turn.result.kind !== 'error'" class="step">
          <small>
            <i :class="endpointMeta(turn.result.endpoint).icon" aria-hidden="true"></i> {{ endpointMeta(turn.result.endpoint).label }} respondió
          </small>
          <strong :class="routeMeta(turn.result.route).tone">
            <i :class="routeMeta(turn.result.route).icon" aria-hidden="true"></i> {{ routeMeta(turn.result.route).label }}
          </strong>
          <em>
            {{ turn.result.decision }} · {{ stageMeta(turn.result.step).label }} · {{ turn.result.durationMs }} ms
            <template v-if="turn.result.duplicated"> · reintento</template>
            <template v-if="turn.result.orderNumber"> · {{ turn.result.orderNumber }}</template>
          </em>
        </span>
        <span v-else-if="turn.result?.kind === 'error'" class="step error">
          <small>
            <i :class="endpointMeta(turn.result.endpoint).icon" aria-hidden="true"></i> {{ endpointMeta(turn.result.endpoint).label }} falló
          </small>
          <strong><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> {{ turn.result.error }}</strong>
        </span>
        <span v-else-if="turn.decision" class="step pending">
          <small>Sin respuesta registrada</small>
          <em>¿La Rule de «{{ routeMeta(turn.decision.route).label }}» existe en BuilderBot?</em>
        </span>
      </div>
      <!-- eslint-disable-next-line vue/no-v-html -- texto escapado en whatsappHtml -->
      <p v-if="turn.result?.reply" class="reply" v-html="whatsappHtml(turn.result.reply)"></p>
    </li>
  </ol>
</template>

<style scoped lang="scss">
.activity {
  @include stack($space-3);
}

.empty {
  padding: $space-8 $space-6;
  color: $text-muted;
  font-size: $admin-text-md;
  text-align: center;
}

.turn {
  @include stack($space-3);
  padding: $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-card;

  &.failed {
    border-color: rgba($danger-500, 0.4);
    background: $danger-100;
  }
}

.turn-head {
  @include row($space-3, baseline);

  time {
    @include mono-data($text-muted, $admin-text-xs);
    flex: none;
  }

  .said {
    min-width: 0;
    color: $text-strong;
    font-size: $admin-text-md;
    font-weight: $weight-semibold;
    overflow-wrap: anywhere;

    i {
      color: $text-muted;
      font-size: $admin-text-xs;
    }
  }
}

.steps {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.step {
  @include stack(4px);
  padding: $space-2 $space-3;
  border-radius: $radius-sm;
  background: $surface-sunken;

  small {
    @include admin-label($text-muted);
  }

  strong {
    font-size: $admin-text-sm;

    &.ok {
      color: $success-500;
    }

    &.warn {
      color: $warning-500;
    }

    &.info {
      color: $cyan-dark;
    }
  }

  em {
    @include mono-data($text-muted, $admin-text-xs);
    font-style: normal;
  }

  &.error strong {
    color: $danger-500;
  }

  &.pending {
    border: 1px dashed $warning-500;
  }
}

.arrow {
  color: $text-muted;
  font-size: $admin-text-sm;
}

.reply {
  padding: $space-3;
  border-left: 3px solid $whatsapp;
  border-radius: 0 $radius-sm $radius-sm 0;
  background: $surface-page;
  color: $text-body;
  font-size: $admin-text-md;
  line-height: 1.5;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

@include from($bp-md) {
  .activity {
    flex: 1;
    min-height: 0;
    max-height: none;
    overflow-y: auto;
  }
}
</style>
