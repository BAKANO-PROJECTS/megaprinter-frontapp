<script setup lang="ts">
// Cabecera de las tarjetas de usuarios y técnicos: ícono, antetítulo y título.
defineProps<{ icon: string; eyebrow: string; title: string }>()
</script>

<template>
  <header class="card-head">
    <span class="title-icon"><i :class="icon" aria-hidden="true"></i></span>
    <div>
      <p class="eyebrow">{{ eyebrow }}</p>
      <h2>{{ title }}</h2>
    </div>
  </header>
</template>

<style scoped lang="scss">
.card-head {
  @include row($space-3);
  padding: $space-5;
  border-bottom: 1px solid $border-subtle;

  h2 {
    margin-top: 2px;
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
  }
}

.eyebrow {
  @include admin-eyebrow;
}

.title-icon {
  display: flex;
  width: 40px;
  height: 40px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-sm;
  background: $cyan-wash;
  color: $cyan-deep;
}
</style>
