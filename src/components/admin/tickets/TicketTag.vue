<script setup lang="ts">
import { computed } from 'vue'
import { tagLook } from '@/components/admin/tickets/ticketSmart'

/** Etiqueta de color del tablero (equipo o tipo de servicio). */
const props = defineProps<{ tagKey: string; label: string; count?: number }>()
const look = computed(() => tagLook(props.tagKey))
</script>

<template>
  <span class="ticket-tag" :class="`tone-${look.tone}`">
    <i :class="look.icon" aria-hidden="true"></i>{{ label }}<strong v-if="count !== undefined">{{ count }}</strong>
  </span>
</template>

<style scoped lang="scss">
// Tintes claros con texto oscuro del mismo tono: contraste AA sobre la tarjeta blanca.
$tones: (
  'blue': (#e0ecff, #1d4ed8),
  'violet': (#efe6ff, #6d28d9),
  'teal': (#d9f5ef, #0f766e),
  'slate': (#eceef1, #475569),
  'green': (#dcf5e3, #15803d),
  'sky': (#dff2fd, #0369a1),
  'red': (#fde4e4, #b91c1c),
  'amber': (#fdf0d2, #a16207),
  'indigo': (#e5e7ff, #4338ca),
  'cyan': (#d8f4f8, #0e7490),
  'pink': (#fce4f1, #be185d),
  'orange': (#ffe8d6, #c2410c),
);

.ticket-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;

  strong {
    margin-left: 2px;
    opacity: 0.75;
  }
}

@each $name, $pair in $tones {
  .tone-#{$name} {
    background: nth($pair, 1);
    color: nth($pair, 2);
  }
}
</style>
