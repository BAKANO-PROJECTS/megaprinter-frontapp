<script setup lang="ts">
import StatePanel from '@/components/ui/StatePanel.vue'
import AttentionPanel from './AttentionPanel.vue'
import { HANDOFF_STATUS, type AttentionReport } from '@/services/reports'

// Quién pidió una persona ese día, si alguien le respondió y accesos al chat.
defineProps<{ handoffs: AttentionReport['handoffs'] }>()

const time = (iso: string) => new Date(iso).toLocaleTimeString('es-EC', { timeZone: 'America/Guayaquil', hour: '2-digit', minute: '2-digit' })
const waLink = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`
</script>

<template>
  <AttentionPanel title="Pidieron una persona" icon="fa-solid fa-user-clock" :count="handoffs.length">
    <div v-if="!handoffs.length" class="panel-empty">
      <StatePanel title="Nadie pidió asesor este día." icon="fa-solid fa-user-check" />
    </div>
    <ul v-else class="handoffs">
      <li v-for="item in handoffs" :key="item.phone + item.at" :class="HANDOFF_STATUS[item.status].tone">
        <div class="who">
          <strong>{{ item.name || item.phone }}</strong>
          <span>{{ time(item.at) }}<template v-if="item.name"> · {{ item.phone }}</template></span>
        </div>
        <p class="said">
          "{{ item.reason }}"<template v-if="item.followUps">
            · luego escribió {{ item.followUps }} {{ item.followUps === 1 ? 'vez' : 'veces'
            }}<template v-if="item.lastMessage && item.lastMessage !== item.reason">, la última: "{{ item.lastMessage }}"</template>
          </template>
        </p>
        <div class="row-end">
          <span class="status" :class="HANDOFF_STATUS[item.status].tone">
            <i :class="HANDOFF_STATUS[item.status].icon" aria-hidden="true"></i>
            {{ HANDOFF_STATUS[item.status].label }}<template v-if="item.responseMinutes != null"> · {{ item.responseMinutes }} min</template>
          </span>
          <a :href="waLink(item.phone)" target="_blank" rel="noopener" class="wa">
            <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Abrir chat
          </a>
          <router-link :to="{ name: 'AdminBot', query: { phone: item.phone } }" class="ghost">Ver conversación</router-link>
        </div>
      </li>
    </ul>
  </AttentionPanel>
</template>

<style scoped lang="scss">
.handoffs li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2 $space-4;
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;
  border-left: 4px solid transparent;

  &:last-child {
    border-bottom: 0;
  }

  &.danger {
    border-left-color: $danger;
  }

  &.warn {
    border-left-color: $yellow;
  }

  &.ok {
    border-left-color: $ok;
  }
}

.who {
  @include stack(2px);
  flex: 0 1 220px;
  min-width: 0;

  strong {
    color: $text-strong;
    font-size: $admin-text-base;
  }

  span {
    @include mono-data($text-muted, $admin-text-xs);
  }
}

.said {
  flex: 1 1 260px;
  min-width: 0;
  color: $text-body;
  font-size: $admin-text-md;
  overflow-wrap: anywhere;
}

.row-end {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.status {
  @include admin-badge;

  &.ok {
    background: $success-100;
    color: $success-500;
  }

  &.danger {
    background: $danger-100;
    color: $danger-500;
  }

  &.warn {
    background: $yellow-wash;
    color: $yellow-deep;
  }
}

.wa {
  @include button-whatsapp;
  min-height: 44px;
  padding: 6px 12px;
  font-size: $admin-text-xs;
}

.ghost {
  @include button-secondary;
  min-height: 44px;
  padding: 6px 12px;
  font-size: $admin-text-xs;
}
</style>
