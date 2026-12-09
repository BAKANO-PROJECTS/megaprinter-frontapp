<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma del reporte mientras carga: cinco tarjetas de métricas, la lista de quién pidió asesor y dos paneles.
const bars = [30, 55, 80, 45, 95, 70, 40, 60, 85, 50, 35, 65, 25, 45, 20, 30]
</script>

<template>
  <div class="report-skeleton" role="status" aria-busy="true" aria-label="Preparando reporte">
    <div class="kpis">
      <div v-for="n in 5" :key="n" class="kpi">
        <BaseSkeleton width="60px" height="2.2rem" radius="6px" />
        <BaseSkeleton width="80%" height="0.95rem" radius="4px" />
        <BaseSkeleton width="55%" height="0.7rem" radius="4px" />
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <BaseSkeleton width="210px" height="1.2rem" radius="6px" />
        <BaseSkeleton width="32px" height="22px" radius="999px" />
      </div>
      <div v-for="n in 3" :key="n" class="row">
        <div class="who">
          <BaseSkeleton width="140px" height="1rem" radius="4px" />
          <BaseSkeleton width="100px" height="0.7rem" radius="4px" />
        </div>
        <BaseSkeleton variant="text" :lines="2" class="said" />
        <div class="actions">
          <BaseSkeleton width="110px" height="26px" radius="999px" />
          <BaseSkeleton width="104px" height="44px" radius="999px" />
          <BaseSkeleton width="132px" height="44px" radius="999px" />
        </div>
      </div>
    </div>

    <div class="split">
      <div class="panel">
        <div class="panel-head"><BaseSkeleton width="180px" height="1.2rem" radius="6px" /></div>
        <div class="bars">
          <BaseSkeleton v-for="(height, index) in bars" :key="index" :height="`${height}%`" radius="4px 4px 0 0" class="bar" />
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><BaseSkeleton width="220px" height="1.2rem" radius="6px" /></div>
        <div v-for="n in 4" :key="n" class="missed">
          <BaseSkeleton width="140px" height="0.7rem" radius="4px" />
          <BaseSkeleton width="85%" height="0.95rem" radius="4px" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.report-skeleton {
  @include stack($space-6);
}

.kpis {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.kpi {
  @include stack($space-2);
  flex: 1 1 150px;
  padding: $space-4 $space-5;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
}

.panel {
  @include admin-card(0);
  overflow: hidden;
}

.panel-head {
  @include row($space-2);
  justify-content: space-between;
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2 $space-4;
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;

  &:last-child {
    border-bottom: 0;
  }
}

.who {
  @include stack(6px);
  flex: 0 1 220px;
}

.said {
  flex: 1 1 260px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.split {
  display: flex;
  flex-wrap: wrap;
  gap: $space-4;

  > .panel {
    flex: 1 1 360px;
    min-width: 0;
  }
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 220px;
  padding: $space-5 $space-5 $space-3;

  .bar {
    flex: 1 0 12px;
  }
}

.missed {
  @include stack(6px);
  padding: $space-3 $space-5;
  border-bottom: 1px solid $border-subtle;
}
</style>
