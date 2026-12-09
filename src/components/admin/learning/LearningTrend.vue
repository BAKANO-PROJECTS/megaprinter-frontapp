<script setup lang="ts">
import { computed } from 'vue'
import type { LearningRun } from '@/services/learning'

// ¿Está mejorando? Los últimos 14 días revisados: cuánto no entendió y cuánto pasó a asesor.
const props = defineProps<{ runs: LearningRun[] }>()

const latest = computed(() => props.runs[0])
const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0)
const dayLabel = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('es-EC', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
</script>

<template>
  <section class="trend">
    <header class="section-head">
      <h2>¿Está mejorando?</h2>
      <span class="count">Menos es mejor</span>
    </header>
    <p v-if="!runs.length" class="muted">Todavía no hay días revisados. El primero sale mañana a las 7:00 o con “Revisar ayer ahora”.</p>
    <p v-else-if="latest?.summary" class="summary">{{ latest.summary }}</p>
    <ul v-if="runs.length" class="days">
      <li v-for="run in runs.slice(0, 14)" :key="run._id" class="day">
        <span class="day-date">{{ dayLabel(run._id) }}</span>
        <span class="day-people">{{ run.metrics.conversations }} personas</span>
        <div class="bar-wrap" :title="`No entendió ${run.metrics.notUnderstood} de ${run.metrics.messages} mensajes`">
          <span class="bar" :style="{ width: `${Math.min(pct(run.metrics.notUnderstood, run.metrics.messages) * 3, 100)}%` }"></span>
        </div>
        <span class="day-stat">No entendió {{ pct(run.metrics.notUnderstood, run.metrics.messages) }}%</span>
        <span class="day-stat">A asesor {{ pct(run.metrics.handoffs, run.metrics.conversations) }}%</span>
      </li>
    </ul>
    <details v-if="latest?.devSuggestions?.length" class="dev">
      <summary>Ideas para el desarrollador ({{ latest.devSuggestions.length }})</summary>
      <ul>
        <li v-for="(item, index) in latest.devSuggestions" :key="index">{{ item }}</li>
      </ul>
    </details>
  </section>
</template>

<style scoped lang="scss">
.trend {
  @include admin-card($space-5);
  @include stack($space-4);
}

.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: $space-2;

  h2 {
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
  }

  .count {
    @include mono-data($text-muted, $admin-text-xs);
  }
}

.muted {
  color: $text-muted;
  font-size: $admin-text-md;
}

.summary {
  color: $text-body;
  font-size: $admin-text-md;
  line-height: $leading-body;
}

.days {
  @include stack($space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.day {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-1 $space-3;
  padding-block: $space-2;
  border-top: 1px solid $border-subtle;
  font-size: $admin-text-sm;
}

.day-date {
  min-width: 96px;
  color: $text-strong;
  font-weight: $weight-bold;
  text-transform: capitalize;
}

.day-people {
  @include mono-data($text-muted, $admin-text-xs);
  min-width: 90px;
}

.bar-wrap {
  display: flex;
  height: 8px;
  flex: 1 1 120px;
  overflow: hidden;
  border-radius: $radius-pill;
  background: $surface-sunken;
}

.bar {
  border-radius: $radius-pill;
  background: $danger-500;
}

.day-stat {
  @include mono-data($text-body, $admin-text-xs);
}

.dev {
  color: $text-body;
  font-size: $admin-text-sm;

  summary {
    padding-block: $space-3;
    cursor: pointer;
    font-weight: $weight-bold;
  }

  ul {
    @include stack($space-2);
    margin-top: $space-2;
    padding-left: $space-5;
  }
}
</style>
