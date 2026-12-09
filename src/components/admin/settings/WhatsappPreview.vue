<script setup lang="ts">
// Tarjeta con la vista previa del mensaje que recibe el cliente por WhatsApp.
import { boldWhatsapp, type PreviewMessage } from './whatsappPreview'

defineProps<{
  messages: PreviewMessage[]
  emptyText: string
  hint: string
}>()
</script>

<template>
  <aside class="preview-card">
    <header class="preview-head">
      <span class="wa-avatar"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></span>
      <div>
        <strong>Vista previa</strong>
        <span>Lo que recibe el cliente por WhatsApp</span>
      </div>
    </header>
    <div class="chat">
      <template v-if="messages.length">
        <template v-for="(message, index) in messages" :key="index">
          <!-- eslint-disable-next-line vue/no-v-html -- texto escapado en boldWhatsapp() -->
          <p v-if="message.kind === 'bubble'" class="bubble" v-html="boldWhatsapp(message.text)"></p>
          <p v-else class="hint-line">{{ message.text }}</p>
        </template>
      </template>
      <p v-else class="hint-line">{{ emptyText }}</p>
    </div>
    <p class="hint">
      <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
      {{ hint }}
    </p>
  </aside>
</template>

<style scoped lang="scss">
.preview-card {
  @include admin-card(0);
  overflow: hidden;

  @include from($bp-lg) {
    position: sticky;
    top: $space-6;
    width: 360px;
    flex: none;
  }
}

.preview-head {
  @include row($space-3);
  padding: $space-4 $space-5;
  background: #075e54;
  color: $paper-white;

  div {
    @include stack(2px);
  }

  strong {
    font-size: $admin-text-md;
  }

  span {
    color: rgba(255, 255, 255, 0.78);
    font-size: $admin-text-xs;
  }
}

.wa-avatar {
  display: flex;
  width: 36px;
  height: 36px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-pill;
  background: rgba(255, 255, 255, 0.16);
  font-size: 1.15rem;
}

.chat {
  @include stack($space-3);
  padding: $space-5;
  background: #efeae2;
}

.bubble {
  align-self: flex-start;
  max-width: 92%;
  padding: $space-3 $space-4;
  border-radius: $radius-xs $radius-md $radius-md $radius-md;
  background: $paper-white;
  box-shadow: 0 1px 1px rgba(12, 12, 14, 0.12);
  color: $key-900;
  font-size: $admin-text-md;
  line-height: $leading-body;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.hint-line {
  align-self: center;
  padding: 4px 10px;
  border-radius: $radius-sm;
  background: rgba(255, 255, 255, 0.7);
  color: $text-body;
  font-size: $admin-text-xs;
  text-align: center;
}

.hint {
  @include row($space-2, flex-start);
  padding: $space-4 $space-5;
  color: $text-body;
  font-size: $admin-text-sm;
  line-height: $leading-body;

  i {
    margin-top: 3px;
    color: $cyan-deep;
  }
}
</style>
