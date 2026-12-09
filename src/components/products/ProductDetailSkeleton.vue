<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

// Misma forma que la ficha de producto: enlace de volver, galería, bloque de
// precio con acciones y la tabla de especificaciones.
</script>

<template>
  <div class="detail-skeleton" aria-hidden="true">
    <BaseSkeleton width="150px" height="14px" radius="4px" />

    <div class="main">
      <div class="visual"><BaseSkeleton height="100%" radius="0" /></div>

      <div class="summary">
        <BaseSkeleton width="180px" height="11px" radius="4px" />
        <BaseSkeleton width="85%" height="40px" radius="8px" />
        <BaseSkeleton variant="text" :lines="3" height="1.1em" />
        <div class="pricing">
          <BaseSkeleton width="140px" height="12px" radius="4px" />
          <BaseSkeleton width="170px" height="44px" radius="8px" />
          <BaseSkeleton width="120px" height="10px" radius="4px" />
          <BaseSkeleton width="220px" height="12px" radius="4px" />
        </div>
        <div class="actions">
          <BaseSkeleton width="170px" height="48px" radius="10px" />
          <BaseSkeleton width="220px" height="48px" radius="10px" />
        </div>
      </div>
    </div>

    <div class="details">
      <div class="details-head">
        <BaseSkeleton width="120px" height="11px" radius="4px" />
        <BaseSkeleton width="220px" height="56px" radius="8px" />
      </div>
      <div class="specs">
        <div v-for="n in 5" :key="n" class="spec">
          <BaseSkeleton width="30%" height="12px" radius="4px" />
          <BaseSkeleton width="38%" height="12px" radius="4px" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.detail-skeleton {
  @include stack($space-6);
}

.main {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
  box-shadow: $shadow-md;
}

.visual {
  height: 320px;
}

.summary {
  @include stack($space-5);
  padding: $space-8 $space-6;
}

.pricing {
  @include stack($space-2);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.details {
  @include stack($space-6);
  margin-top: $space-2;
  padding: $space-8 $space-6;
  border-radius: $radius-lg;
  background: $surface-sunken;
}

.details-head {
  @include stack($space-3);
}

.specs {
  display: flex;
  flex-direction: column;
  border-top: 1px solid $border-strong;
}

.spec {
  display: flex;
  justify-content: space-between;
  gap: $space-5;
  padding-block: $space-3;
  border-bottom: 1px solid $border-strong;
}

@include from($bp-md) {
  .main {
    min-height: 520px;
    flex-direction: row;
  }

  .visual,
  .summary {
    width: 50%;
  }

  .visual {
    height: auto;
  }

  .summary {
    justify-content: center;
    padding: $space-12;
  }

  .details {
    flex-direction: row;
    justify-content: space-between;
    padding: $space-10 $space-12;
  }

  .details-head,
  .specs {
    width: 46%;
  }
}
</style>
