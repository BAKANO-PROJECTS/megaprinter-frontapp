<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import type { BotHistoryEntry } from '@/services/bot'
import { timeOf, whatsappHtml } from '@/components/admin/bot/botLabels'

// El chat tal como lo vio el cliente, siempre bajado al último mensaje.
const props = defineProps<{ history: BotHistoryEntry[]; phone: string }>()

const chatBox = ref<HTMLElement | null>(null)
const isPdf = (url: string) => /\.pdf($|\?)|\/raw\/upload\//i.test(url)

const scrollChatToEnd = async () => {
  await nextTick()
  if (chatBox.value) chatBox.value.scrollTop = chatBox.value.scrollHeight
}

watch(() => [props.phone, props.history.length], () => void scrollChatToEnd())
onMounted(scrollChatToEnd)
</script>

<template>
  <div ref="chatBox" class="chat" role="tabpanel">
    <p v-if="!history.length" class="empty">Sin mensajes guardados (la conversación se borra tras 3 días sin actividad).</p>
    <div v-for="(entry, index) in history" :key="index" class="bubble" :class="entry.role">
      <a v-if="entry.mediaUrl" :href="entry.mediaUrl" target="_blank" rel="noopener" class="media">
        <span v-if="isPdf(entry.mediaUrl)"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Ver archivo</span>
        <img v-else :src="entry.mediaUrl" alt="Archivo enviado por el cliente" loading="lazy" />
      </a>
      <!-- eslint-disable-next-line vue/no-v-html -- texto escapado en whatsappHtml -->
      <p v-if="!entry.mediaUrl || !entry.content.startsWith('[')" v-html="whatsappHtml(entry.content)"></p>
      <time>{{ timeOf(entry.createdAt) }}</time>
    </div>
  </div>
</template>

<style scoped lang="scss">
// Fondo del chat como WhatsApp: el asesor reconoce de inmediato quién dijo qué.
$chat-bg: #efeae2;
$bubble-out: #d9fdd3;

.chat {
  @include stack($space-2);
  max-height: 70vh;
  overflow-y: auto;
  padding: $space-4;
  border-radius: $radius-md;
  background: $chat-bg;
  overscroll-behavior: contain;
}

.empty {
  padding: $space-8 $space-6;
  color: $text-muted;
  font-size: $admin-text-md;
  text-align: center;
}

.bubble {
  @include stack(4px);
  max-width: 82%;
  padding: $space-2 $space-3;
  border-radius: $radius-md;
  box-shadow: 0 1px 1px rgba($key-900, 0.08);
  color: $text-strong;
  font-size: $admin-text-md;
  line-height: 1.5;

  p {
    white-space: pre-line;
    overflow-wrap: anywhere;
  }

  p :deep(a) {
    color: $cyan-dark;
  }

  time {
    align-self: flex-end;
    color: $text-muted;
    font-size: $admin-text-xs;
    font-variant-numeric: tabular-nums;
  }

  &.user {
    align-self: flex-start;
    border-top-left-radius: $radius-xs;
    background: $surface-card;
  }

  &.assistant {
    align-self: flex-end;
    border-top-right-radius: $radius-xs;
    background: $bubble-out;
  }
}

.media {
  display: flex;
  overflow: hidden;
  border-radius: $radius-sm;
  background: $surface-card;
  @include focus-ring;

  img {
    width: 100%;
    max-width: 220px;
    max-height: 220px;
    object-fit: contain;
  }

  span {
    @include row($space-2);
    padding: $space-3;
    color: $danger-500;
    font-weight: $weight-semibold;
  }
}

@include from($bp-md) {
  .chat {
    flex: 1;
    min-height: 0;
    max-height: none;
    overflow-y: auto;
  }
}
</style>
