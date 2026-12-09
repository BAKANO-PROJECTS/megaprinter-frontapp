<script setup lang="ts">
import BotListTools from '@/components/admin/bot/BotListTools.vue'
import BotStats from '@/components/admin/bot/BotStats.vue'
import ConversationDetail from '@/components/admin/bot/ConversationDetail.vue'
import ConversationList from '@/components/admin/bot/ConversationList.vue'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useBotConversations } from '@/composables/bot/useBotConversations'

/**
 * Lo que pasa en el bot de WhatsApp, en vivo: conversaciones, el chat de cada
 * cliente, qué decidió /brain y qué respondió cada flujo de BuilderBot.
 */

useAdminEntrance()

const {
  stats,
  conversations,
  visible,
  filtered,
  topRoutes,
  selectedPhone,
  detail,
  loadingList,
  loadingDetail,
  detailError,
  listError,
  search,
  live,
  syncLabel,
  filter,
  loadList,
  loadDetail,
  select,
  back,
  reset,
  clearFilters,
} = useBotConversations()
</script>

<template>
  <div class="bot-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Bot de WhatsApp</p>
        <h1>Conversaciones <em>en vivo</em></h1>
        <p>Cada chat con Mila, lo que decidió el bot y lo que respondió cada flujo de BuilderBot.</p>
      </div>
      <button type="button" class="live" :class="{ on: live }" :aria-pressed="live" @click="live = !live">
        <span class="dot" aria-hidden="true"></span>
        {{ live ? 'En vivo' : 'Pausado' }}
        <small>{{ syncLabel }}</small>
      </button>
    </header>

    <BotStats :stats="stats" :loading="loadingList" data-admin-reveal />

    <section v-if="topRoutes.length" class="routes" data-admin-reveal aria-label="Decisiones de /brain en 24 h">
      <span class="routes-title"><i class="fa-solid fa-brain" aria-hidden="true"></i> Lo que decidió el bot en 24 h</span>
      <span class="route-list">
        <span v-for="item in topRoutes" :key="item.key" class="route-chip">
          <i :class="item.icon" aria-hidden="true"></i>{{ item.label }} <strong>{{ item.count }}</strong>
        </span>
      </span>
    </section>

    <p v-if="listError && conversations.length" class="notice error" role="alert">
      <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{{ listError }}
    </p>

    <section class="workspace" :class="{ 'has-selection': selectedPhone }" data-admin-reveal>
      <aside class="list-pane">
        <BotListTools v-model:search="search" v-model:filter="filter" />
        <ConversationList
          :conversations="visible"
          :selected="selectedPhone"
          :loading="loadingList"
          :error="listError"
          :filtered="filtered"
          @select="select"
          @retry="loadList()"
          @clear="clearFilters"
        />
      </aside>

      <div class="detail-pane">
        <ConversationDetail
          :conversation="detail"
          :loading="loadingDetail"
          :error="detailError"
          @back="back"
          @reset="reset"
          @retry="loadDetail()"
        />
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.bot-page {
  @include admin-page;
}

.page-header {
  @include admin-header;
  margin-bottom: 0;
}

.eyebrow {
  @include admin-eyebrow;

  i {
    color: $whatsapp;
  }
}

.notice {
  @include admin-notice;
}

.live {
  @include row($space-2);
  align-self: flex-start;
  min-height: 44px;
  padding: $space-2 $space-4;
  border: 1px solid $border-subtle;
  border-radius: $radius-pill;
  background: $surface-card;
  color: $text-muted;
  font-size: $admin-text-sm;
  font-weight: $weight-semibold;
  cursor: pointer;
  transition: border-color $duration-base $ease-out;
  @include focus-ring;

  small {
    @include mono-data($text-muted, $admin-text-xs);
  }

  .dot {
    width: 9px;
    height: 9px;
    border-radius: $radius-pill;
    background: $key-300;
  }

  &.on {
    border-color: rgba($success-500, 0.45);
    background: $success-100;
    color: $success-500;

    .dot {
      background: $success-500;
      box-shadow: 0 0 0 0 rgba($success-500, 0.5);
      animation: pulse 1.8s ease-out infinite;
    }
  }

  @include reduced-motion {
    &.on .dot {
      animation: none;
    }
  }
}

@keyframes pulse {
  to {
    box-shadow: 0 0 0 8px rgba($success-500, 0);
  }
}

.routes {
  @include stack($space-3);
  padding: $space-4 $space-5;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
  box-shadow: $shadow-xs;
}

.routes-title {
  @include row($space-2);
  color: $text-strong;
  font-size: $admin-text-sm;
  font-weight: $weight-semibold;

  i {
    color: $magenta;
  }
}

.route-list {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.route-chip {
  @include admin-badge($text-strong, $surface-sunken);
  font-weight: $weight-medium;

  i {
    color: $text-muted;
  }

  strong {
    padding-left: 2px;
    color: $cyan-deep;
    font-family: $font-mono;
    font-weight: $weight-semibold;
  }
}

.workspace {
  display: flex;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
  box-shadow: $shadow-xs;
}

.list-pane {
  display: flex;
  width: 100%;
  flex-direction: column;
  min-width: 0;
}

.detail-pane {
  display: none;
  width: 100%;
  min-width: 0;
}

// Móvil: lista o detalle, uno a la vez.
.has-selection {
  .list-pane {
    display: none;
  }

  .detail-pane {
    display: block;
  }
}

@include from($bp-md) {
  .workspace,
  .workspace.has-selection {
    height: min(820px, calc(100vh - 120px));
    min-height: 620px;

    .list-pane {
      display: flex;
      width: 380px;
      flex: none;
      border-right: 1px solid $border-subtle;
    }

    .detail-pane {
      display: flex;
      flex: 1;
      flex-direction: column;
    }
  }

  .list-pane :deep(.conversation-list) {
    flex: 1;
    overflow-y: auto;
  }
}
</style>
