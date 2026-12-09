<script setup lang="ts">
import StatePanel from '@/components/ui/StatePanel.vue'
import AttentionKpis from '@/components/admin/attention/AttentionKpis.vue'
import AttentionReportSkeleton from '@/components/admin/attention/AttentionReportSkeleton.vue'
import AttentionToolbar from '@/components/admin/attention/AttentionToolbar.vue'
import HandoffList from '@/components/admin/attention/HandoffList.vue'
import HourlyChart from '@/components/admin/attention/HourlyChart.vue'
import MissedList from '@/components/admin/attention/MissedList.vue'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useAttentionReport } from '@/composables/bot/useAttentionReport'

/**
 * Atención por WhatsApp día por día: cuánta gente escribió, cuánta resolvió
 * Mila, quién pidió una persona y si alguien le respondió. El mismo resumen
 * llega por correo al cerrar el día (00:00).
 */

useAdminEntrance()

const { date, report, crm, loading, loadError, sending, isToday, dayLabel, showSkeleton, load, shift, send } = useAttentionReport()
</script>

<template>
  <div class="attention-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-headset" aria-hidden="true"></i> Atención</p>
        <h1>Cómo se atendió <em>WhatsApp</em></h1>
        <p>Quién escribió, qué resolvió Mila y quién quedó esperando a una persona. Cada mañana llega este resumen por correo.</p>
      </div>
      <button class="send" type="button" :disabled="sending || loading" @click="send">
        <i :class="sending ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-paper-plane'" aria-hidden="true"></i> Enviar por correo
      </button>
    </header>

    <AttentionToolbar v-model="date" :is-today="isToday" :day-label="dayLabel" :crm="crm" data-admin-reveal @shift="shift" />

    <AttentionReportSkeleton v-if="showSkeleton" />
    <StatePanel v-else-if="loadError" kind="error" title="No pudimos cargar el reporte" :message="loadError" @retry="load" />

    <template v-else-if="report">
      <AttentionKpis :totals="report.totals" data-admin-reveal />

      <p v-if="!report.crm" class="hint" data-admin-reveal>
        <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
        Falta conectar el CRM de BuilderBot: por ahora "sin atender" se estima cuando el cliente siguió escribiendo 15 minutos después de pedir asesor.
      </p>

      <HandoffList :handoffs="report.handoffs" data-admin-reveal />

      <div class="split">
        <HourlyChart :hourly="report.hourly ?? []" :date="date" data-admin-reveal />
        <MissedList :items="report.notUnderstood" data-admin-reveal />
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.attention-page {
  @include admin-page;
}

.page-header {
  @include admin-header;
}

.eyebrow {
  @include admin-eyebrow;
}

.send {
  @include button-primary;
  align-self: flex-start;
}

.hint {
  @include row($space-2, flex-start);
  padding: $space-3 $space-4;
  border-radius: $radius-md;
  background: $yellow-wash;
  color: $yellow-deep;
  font-size: $admin-text-sm;
}

.split {
  display: flex;
  flex-wrap: wrap;
  gap: $space-4;

  > * {
    flex: 1 1 360px;
    min-width: 0;
  }
}
</style>
