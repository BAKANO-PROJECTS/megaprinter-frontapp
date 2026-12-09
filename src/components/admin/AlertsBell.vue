<script setup lang="ts">
import { ref } from 'vue'
import { ALERT_META } from '@/services/alerts'
import AlertsSkeleton from '@/components/admin/layout/AlertsSkeleton.vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import { timeAgo, useAlertsFeed } from '@/components/admin/layout/useAlertsFeed'

/**
 * Campana de alertas del panel: pedidos nuevos, pagos, comprobantes, tickets,
 * chats derivados a un asesor y correos que no salieron. Se actualiza sola.
 */
const open = ref(false)
const { alerts, unread, loaded, error, label, retry, go, readAll } = useAlertsFeed(() => (open.value = false))
</script>

<template>
  <div class="alerts">
    <button
      type="button"
      class="bell"
      :class="{ ringing: unread > 0 }"
      :aria-expanded="open"
      :aria-label="unread ? `${unread} alertas sin leer` : 'Alertas'"
      @click="open = !open"
    >
      <i class="fa-solid fa-bell" aria-hidden="true"></i>
      <span v-if="unread" class="count">{{ label }}</span>
    </button>

    <div v-if="open" class="scrim" @click="open = false"></div>
    <section v-if="open" class="panel" aria-label="Alertas">
      <header>
        <strong>Alertas</strong>
        <button v-if="unread" type="button" class="read-all" @click="readAll">Marcar todo como leído</button>
      </header>
      <div v-if="error" class="state">
        <StatePanel kind="error" title="No pudimos cargar las alertas" :message="error" @retry="retry" />
      </div>
      <AlertsSkeleton v-else-if="!loaded" />
      <p v-else-if="!alerts.length" class="empty">
        <i class="fa-regular fa-bell-slash" aria-hidden="true"></i> Sin alertas por ahora
      </p>
      <ul v-else>
        <li v-for="alert in alerts" :key="alert._id">
          <button type="button" class="item" :class="[ALERT_META[alert.type]?.tone, { unread: !alert.read }]" @click="go(alert)">
            <span class="icon"><i :class="ALERT_META[alert.type]?.icon ?? 'fa-solid fa-bell'" aria-hidden="true"></i></span>
            <span class="copy">
              <strong>{{ alert.title }}</strong>
              <small v-if="alert.body">{{ alert.body }}</small>
              <time>{{ timeAgo(alert.createdAt) }}</time>
            </span>
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped lang="scss" src="./layout/AlertsBell.scss"></style>
