<script setup lang="ts">
// Estado vacío o de error de una vista con datos: ícono, título, mensaje y una
// acción (reintentar, limpiar filtros…). Nunca una lista vacía sin explicación.
//   <StatePanel kind="error" :message="error" @retry="load" />
//   <StatePanel kind="empty" title="Sin pedidos" message="…" action-label="Limpiar filtros" @retry="clear" />
withDefaults(
  defineProps<{
    kind?: 'empty' | 'error'
    title?: string
    message?: string
    icon?: string
    actionLabel?: string
    actionIcon?: string
    tone?: 'light' | 'dark'
  }>(),
  { kind: 'empty', title: '', message: '', icon: '', actionLabel: '', actionIcon: '', tone: 'light' },
)
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="state-panel" :class="[`state-panel--${kind}`, `state-panel--${tone}`]" :role="kind === 'error' ? 'alert' : 'status'">
    <i :class="icon || (kind === 'error' ? 'fa-solid fa-triangle-exclamation' : 'fa-regular fa-folder-open')" aria-hidden="true"></i>
    <h3>{{ title || (kind === 'error' ? 'No pudimos cargar la información' : 'No hay nada por aquí') }}</h3>
    <p v-if="message">{{ message }}</p>
    <slot />
    <button
      v-if="actionLabel || kind === 'error'"
      type="button"
      class="state-panel__action"
      @click="emit('retry')"
    >
      <i :class="actionIcon || (kind === 'error' ? 'fa-solid fa-rotate-right' : 'fa-solid fa-filter-circle-xmark')" aria-hidden="true"></i>
      {{ actionLabel || 'Reintentar' }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.state-panel {
  @include empty-state;
  padding: $space-12 $space-6;
  border: 1px dashed $border-strong;
  border-radius: $radius-lg;
  background: $surface-card;

  &--error > i {
    color: $danger;
  }

  &--dark {
    border-color: $border-on-dark-strong;
    background: transparent;
    color: $text-on-dark-muted;

    h3 {
      color: $text-on-dark;
    }
  }

  &__action {
    @include button-secondary;
    min-height: 44px;
    margin-top: $space-2;
  }
}
</style>
