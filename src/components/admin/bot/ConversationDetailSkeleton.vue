<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Forma del detalle mientras carga: cabecera, embudo, datos y burbujas alternadas.
const bubbles = [
  { side: 'in', width: '58%', lines: 2 },
  { side: 'out', width: '66%', lines: 3 },
  { side: 'in', width: '40%', lines: 1 },
  { side: 'out', width: '72%', lines: 2 },
  { side: 'in', width: '50%', lines: 1 },
]
</script>

<template>
  <div class="detail-skeleton" role="status" aria-busy="true" aria-label="Preparando conversación">
    <div class="head">
      <div class="who">
        <BaseSkeleton width="45%" height="1.15rem" radius="6px" />
        <BaseSkeleton width="62%" height="0.8rem" radius="4px" />
      </div>
      <div class="actions">
        <BaseSkeleton width="128px" height="40px" radius="999px" />
        <BaseSkeleton width="116px" height="40px" radius="999px" />
      </div>
    </div>
    <div class="funnel">
      <BaseSkeleton v-for="n in 9" :key="n" :width="n === 3 ? '120px' : '34px'" height="30px" radius="999px" />
    </div>
    <div class="facts">
      <BaseSkeleton v-for="n in 4" :key="n" class="fact" height="84px" radius="10px" />
    </div>
    <div class="tabs">
      <BaseSkeleton width="110px" height="1rem" radius="4px" />
      <BaseSkeleton width="170px" height="1rem" radius="4px" />
    </div>
    <div class="chat">
      <div v-for="(bubble, index) in bubbles" :key="index" class="bubble" :class="bubble.side" :style="{ width: bubble.width }">
        <BaseSkeleton variant="text" :lines="bubble.lines" />
        <BaseSkeleton width="52px" height="0.65rem" radius="4px" class="time" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.detail-skeleton {
  @include stack($space-4);
  min-width: 0;
}

.head {
  @include row($space-3);
  flex-wrap: wrap;
  padding-bottom: $space-4;
  border-bottom: 1px solid $border-subtle;
}

.who {
  @include stack(6px);
  min-width: 0;
  flex: 1;
}

.actions {
  display: flex;
  width: 100%;
  gap: $space-2;

  > * {
    flex: 1;
  }
}

.funnel {
  display: flex;
  gap: 6px;
  overflow: hidden;
}

.facts {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;

  .fact {
    flex: 1 1 150px;
  }
}

.tabs {
  display: flex;
  gap: $space-4;
  padding: $space-3 0;
  border-bottom: 1px solid $border-subtle;
}

.chat {
  @include stack($space-3);
  flex: 1;
  padding: $space-4;
  border-radius: $radius-md;
  background: $surface-sunken;
}

.bubble {
  @include stack(6px);
  max-width: 82%;
  padding: $space-3;
  border-radius: $radius-md;
  background: $surface-card;

  &.in {
    align-self: flex-start;
  }

  &.out {
    align-self: flex-end;
  }

  .time {
    align-self: flex-end;
  }
}

@include from($bp-md) {
  .actions {
    width: auto;

    > * {
      flex: none;
    }
  }
}
</style>
