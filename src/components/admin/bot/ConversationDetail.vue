<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { BotConversation } from '@/services/bot'
import StatePanel from '@/components/ui/StatePanel.vue'
import ConversationActivity from '@/components/admin/bot/ConversationActivity.vue'
import ConversationChat from '@/components/admin/bot/ConversationChat.vue'
import ConversationDetailSkeleton from '@/components/admin/bot/ConversationDetailSkeleton.vue'
import ConversationFacts from '@/components/admin/bot/ConversationFacts.vue'
import ConversationHead from '@/components/admin/bot/ConversationHead.vue'
import { groupTurns } from '@/components/admin/bot/botTurns'

const props = defineProps<{ conversation: BotConversation | null; loading: boolean; error: string }>()
const emit = defineEmits<{ back: []; reset: [phone: string]; retry: [] }>()

const tab = ref<'chat' | 'activity'>('chat')
const turns = computed(() => groupTurns(props.conversation?.events ?? []))

// Al abrir otra conversación se vuelve al chat.
watch(
  () => props.conversation?.phone,
  (next, previous) => {
    if (next !== previous) tab.value = 'chat'
  },
)
</script>

<template>
  <section class="detail" aria-live="polite" :aria-busy="loading && !conversation">
    <ConversationDetailSkeleton v-if="!conversation && loading" />
    <div v-else-if="!conversation && error" class="placeholder">
      <button type="button" class="back" aria-label="Volver a la lista" @click="emit('back')">
        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Volver
      </button>
      <StatePanel kind="error" title="No pudimos abrir la conversación" :message="error" @retry="emit('retry')" />
    </div>
    <div v-else-if="!conversation" class="placeholder">
      <span class="wa-icon"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></span>
      <p>Elige una conversación para ver qué está pasando.</p>
    </div>

    <template v-else-if="conversation.state">
      <ConversationHead :conversation="conversation" @back="emit('back')" @reset="emit('reset', $event)" />
      <ConversationFacts :conversation="conversation" />

      <div class="tabs" role="tablist">
        <button type="button" role="tab" :aria-selected="tab === 'chat'" :class="{ active: tab === 'chat' }" @click="tab = 'chat'">
          <i class="fa-solid fa-comments" aria-hidden="true"></i> Chat ({{ conversation.history.length }})
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="tab === 'activity'"
          :class="{ active: tab === 'activity' }"
          @click="tab = 'activity'"
        >
          <i class="fa-solid fa-route" aria-hidden="true"></i> Qué decidió el bot ({{ turns.length }})
        </button>
      </div>

      <ConversationChat v-if="tab === 'chat'" :history="conversation.history" :phone="conversation.phone" />
      <ConversationActivity v-else :turns="turns" />
    </template>
  </section>
</template>

<style scoped lang="scss">
.detail {
  @include stack($space-4);
  min-width: 0;
  padding: $space-4;
}

.placeholder {
  @include stack($space-3);
  align-items: center;
  justify-content: center;
  min-height: 320px;
  flex: 1;
  color: $text-muted;
  font-size: $admin-text-md;
  text-align: center;

  :deep(.state-panel) {
    width: 100%;
  }
}

.wa-icon {
  display: flex;
  width: 64px;
  height: 64px;
  align-items: center;
  justify-content: center;
  border-radius: $radius-pill;
  background: rgba($whatsapp, 0.14);
  color: $whatsapp;
  font-size: 1.75rem;
}

.back {
  @include button-ghost;
  align-self: flex-start;
  min-height: 44px;
  padding: $space-2 $space-3;
}

.tabs {
  display: flex;
  gap: $space-1;
  border-bottom: 1px solid $border-subtle;

  button {
    @include row($space-2);
    min-height: 44px;
    padding: $space-2 $space-3;
    margin-bottom: -1px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    color: $text-muted;
    font-size: $admin-text-md;
    font-weight: $weight-semibold;
    cursor: pointer;
    transition: color $duration-base $ease-out, border-color $duration-base $ease-out;
    @include focus-ring;

    &:hover {
      color: $text-strong;
    }

    &.active {
      border-color: $cyan;
      color: $text-strong;
    }
  }
}

@include from($bp-md) {
  .detail {
    height: 100%;
    padding: $space-5 $space-6;
    overflow: hidden;
  }

  .back {
    display: none;
  }
}
</style>
