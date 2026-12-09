<script setup lang="ts">
import type { BotConversation } from '@/services/bot'
import { timeAgo, waLink } from '@/components/admin/bot/botLabels'

// Cabecera del chat abierto: quién es, abrir en WhatsApp y reiniciar.
defineProps<{ conversation: BotConversation }>()
const emit = defineEmits<{ back: []; reset: [phone: string] }>()
</script>

<template>
  <header class="head">
    <button type="button" class="back" aria-label="Volver a la lista" @click="emit('back')">
      <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
    </button>
    <div class="who">
      <strong>{{ conversation.state.customerName || conversation.phone }}</strong>
      <span><span class="mono">{{ conversation.phone }}</span> · activo {{ timeAgo(conversation.updatedAt) }}</span>
    </div>
    <div class="head-actions">
      <a v-if="waLink(conversation.phone)" :href="waLink(conversation.phone)" target="_blank" rel="noopener" class="wa">
        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span>Abrir chat</span>
      </a>
      <button type="button" class="reset" title="Reiniciar conversación" @click="emit('reset', conversation.phone)">
        <i class="fa-solid fa-rotate-left" aria-hidden="true"></i><span>Reiniciar</span>
      </button>
    </div>
  </header>
</template>

<style scoped lang="scss">
.head {
  @include row($space-3);
  flex-wrap: wrap;
  padding-bottom: $space-4;
  border-bottom: 1px solid $border-subtle;
}

.back {
  @include button-ghost;
  min-width: 44px;
  min-height: 44px;
  padding: $space-2 $space-3;
}

.who {
  @include stack(2px);
  min-width: 0;
  flex: 1;

  strong {
    @include truncate;
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
  }

  > span {
    color: $text-muted;
    font-size: $admin-text-sm;
  }

  .mono {
    font-family: $font-mono;
    font-variant-numeric: tabular-nums;
  }
}

.head-actions {
  display: flex;
  width: 100%;
  gap: $space-2;

  > * {
    flex: 1;
  }
}

.wa {
  @include button-whatsapp;
  padding: $space-2 $space-4;
  font-size: $admin-text-sm;
}

.reset {
  @include button-secondary;
  padding: $space-2 $space-4;
  font-size: $admin-text-sm;
}

@include from($bp-md) {
  .back {
    display: none;
  }

  .head-actions {
    width: auto;

    > * {
      flex: none;
    }
  }
}
</style>
