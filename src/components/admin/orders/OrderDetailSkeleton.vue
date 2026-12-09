<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma del detalle del pedido mientras llega: cabecera, cliente, artículos y estado.
</script>

<template>
  <div class="detail-skeleton" role="status" aria-live="polite">
    <span class="visually-hidden">Obteniendo el detalle del pedido</span>

    <div class="hero">
      <BaseSkeleton width="48px" height="48px" radius="8px" />
      <div class="hero-copy">
        <BaseSkeleton width="55%" height="14px" />
        <div class="badges">
          <BaseSkeleton width="96px" height="24px" radius="999px" />
          <BaseSkeleton width="112px" height="24px" radius="999px" />
        </div>
      </div>
      <div class="hero-total">
        <BaseSkeleton width="40px" height="10px" />
        <BaseSkeleton width="96px" height="26px" />
      </div>
    </div>

    <div class="panel">
      <BaseSkeleton width="110px" height="16px" />
      <div class="facts">
        <div v-for="n in 4" :key="n" class="fact">
          <BaseSkeleton width="60px" height="10px" />
          <BaseSkeleton width="80%" height="14px" />
        </div>
      </div>
      <BaseSkeleton width="220px" height="44px" radius="10px" />
    </div>

    <div class="panel">
      <BaseSkeleton width="110px" height="16px" />
      <div class="rows">
        <BaseSkeleton v-for="n in 3" :key="n" height="44px" radius="8px" />
      </div>
    </div>

    <div class="panel">
      <BaseSkeleton width="140px" height="16px" />
      <div class="steps">
        <div v-for="n in 5" :key="n" class="step">
          <BaseSkeleton variant="circle" width="34px" />
          <BaseSkeleton width="70%" height="12px" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.detail-skeleton {
  @include stack($space-4);
}

.hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3 $space-4;
  padding: $space-4;
  border-radius: $radius-lg;
  background: $surface-sunken;
}

.hero-copy {
  @include stack($space-2);
  flex: 1 1 200px;
  min-width: 0;
}

.badges {
  @include row($space-2);
}

.hero-total {
  @include stack(6px);
  align-items: flex-end;
  margin-left: auto;
}

.panel {
  @include stack($space-4);
  padding: $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
}

.facts {
  display: flex;
  flex-wrap: wrap;
  gap: $space-4 $space-5;
}

.fact {
  @include stack(6px);
  flex: 1 1 140px;
}

.rows {
  @include stack($space-2);
}

.steps {
  @include stack($space-3);
}

.step {
  @include row($space-3);
  flex: 1;
}

@include from($bp-md) {
  .panel {
    padding: $space-5;
  }

  .steps {
    flex-direction: row;
  }

  .step {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
