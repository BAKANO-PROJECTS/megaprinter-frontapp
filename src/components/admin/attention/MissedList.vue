<script setup lang="ts">
import StatePanel from '@/components/ui/StatePanel.vue'
import AttentionPanel from './AttentionPanel.vue'
import type { AttentionReport } from '@/services/reports'

// Mensajes que Mila no entendió ese día.
defineProps<{ items: AttentionReport['notUnderstood'] }>()

const time = (iso: string) => new Date(iso).toLocaleTimeString('es-EC', { timeZone: 'America/Guayaquil', hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <AttentionPanel title="Lo que Mila no entendió" icon="fa-solid fa-circle-question" :count="items.length">
    <div v-if="!items.length" class="panel-empty">
      <StatePanel title="Mila entendió todo este día" icon="fa-solid fa-hands-clapping" />
    </div>
    <ul v-else class="missed">
      <li v-for="item in items" :key="item.phone + item.at">
        <span class="when">{{ time(item.at) }} · {{ item.name || item.phone }}</span>
        <p>"{{ item.message }}"</p>
      </li>
    </ul>
  </AttentionPanel>
</template>

<style scoped lang="scss">
.missed {
  max-height: 320px;
  overflow-y: auto;

  li {
    @include stack(2px);
    padding: $space-3 $space-5;
    border-bottom: 1px solid $border-subtle;

    &:last-child {
      border-bottom: 0;
    }
  }

  .when {
    @include mono-data($text-muted, $admin-text-xs);
  }

  p {
    color: $text-strong;
    font-size: $admin-text-md;
    overflow-wrap: anywhere;
  }
}
</style>
