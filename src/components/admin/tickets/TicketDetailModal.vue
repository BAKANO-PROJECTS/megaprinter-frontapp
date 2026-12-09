<script setup lang="ts">
import { ref, watch } from 'vue'
import AppModal from '@/components/ui/AppModal.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import TicketActions from './TicketActions.vue'
import { CLASSIFICATION_LABEL, DEVICE_ICON, summarizeTicket, updateTicket, type ServiceTicket, type TicketAssignee } from '@/services/tickets'
import { errorMessage } from '@/services/http'
import { useAuthStore } from '@/stores/auth'
import { useDialogStore } from '@/stores/dialog'
import { deviceName, waLink } from './ticketFormat'

/** Detalle de un ticket: resumen con IA, datos del cliente y acciones. */
const props = defineProps<{ ticket: ServiceTicket | null; assignees: TicketAssignee[]; mine: boolean }>()
const emit = defineEmits<{ close: []; updated: [ticket: ServiceTicket]; saved: [message: string] }>()
const auth = useAuthStore()
const dialog = useDialogStore()

const saving = ref(false)
const summarizing = ref(false)

const summarize = async (quiet = false) => {
  if (!props.ticket || summarizing.value) return
  summarizing.value = true
  try {
    emit('updated', await summarizeTicket(props.ticket._id))
  } catch (caught) {
    if (!quiet) await dialog.notify({ title: 'No se pudo resumir', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
  } finally {
    summarizing.value = false
  }
}

// Tickets de antes del resumen, o si la IA no alcanzó al crearlo.
watch(
  () => props.ticket?._id,
  (id) => id && !props.ticket?.summary?.at && void summarize(true),
  { immediate: true },
)

const save = async (data: Parameters<typeof updateTicket>[1], message: string, done?: () => void) => {
  if (!props.ticket) return
  saving.value = true
  try {
    emit('updated', await updateTicket(props.ticket._id, data))
    emit('saved', message)
    done?.()
  } catch (caught) {
    await dialog.notify({ title: 'No se pudo guardar', message: errorMessage(caught, 'Intenta de nuevo.'), tone: 'danger' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AppModal
    :open="!!ticket"
    size="lg"
    :eyebrow="ticket?.type === 'suministros' ? 'Suministros' : 'Servicio técnico'"
    :title="ticket ? `${ticket.ticketNumber} · ${ticket.customerName || ticket.customerPhone}` : ''"
    @close="emit('close')"
  >
    <div v-if="ticket" class="detail">
      <section class="summary" :class="{ attention: ticket.summary?.needsAttention }" aria-live="polite">
        <header>
          <p class="eyebrow"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Resumen</p>
          <span v-if="ticket.summary?.classification" class="chip">{{ CLASSIFICATION_LABEL[ticket.summary.classification] ?? ticket.summary.classification }}</span>
          <button type="button" class="regen" :disabled="summarizing" @click="summarize()">
            <i :class="summarizing ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-rotate'" aria-hidden="true"></i>
            {{ ticket.summary?.at ? 'Regenerar' : 'Resumir' }}
          </button>
        </header>
        <template v-if="ticket.summary?.at">
          <p><strong>Qué busca:</strong> {{ ticket.summary.text }}</p>
          <p v-if="ticket.summary.wants"><strong>Qué quiere:</strong> {{ ticket.summary.wants }}</p>
          <p v-if="ticket.summary.needsAttention" class="reason"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> {{ ticket.summary.reason }}</p>
        </template>
        <BaseSkeleton v-else-if="summarizing" variant="text" :lines="3" height="13px" />
        <p v-else class="muted">Aún no hay resumen.</p>
      </section>

      <div class="facts">
        <div><span>Cliente</span><strong>{{ ticket.customerName || '—' }}</strong></div>
        <div><span>WhatsApp</span><strong>{{ ticket.customerPhone }}</strong></div>
        <div v-if="ticket.type === 'servicio_tecnico'">
          <span>Equipo</span>
          <strong><i v-if="DEVICE_ICON[ticket.device]" :class="DEVICE_ICON[ticket.device]" aria-hidden="true"></i> {{ deviceName(ticket.device) || '—' }}</strong>
        </div>
        <div>
          <span>Precio sugerido</span>
          <strong>{{ ticket.priceMin != null ? `$${ticket.priceMin} – $${ticket.priceMax}` : 'Por cotizar' }}</strong>
          <small v-if="ticket.category">{{ ticket.category }} · {{ ticket.priceSource }}</small>
        </div>
      </div>
      <p v-if="ticket.tags?.length" class="tags">
        <span v-for="tag in ticket.tags" :key="tag" class="tag"><i class="fa-solid fa-tag" aria-hidden="true"></i> {{ tag }}</span>
      </p>
      <p class="issue-box"><strong>Lo que contó:</strong> {{ ticket.issue }}</p>
      <div v-if="ticket.photos?.length" class="ticket-photos">
        <a v-for="(url, index) in ticket.photos" :key="url" :href="url" target="_blank" rel="noopener" :aria-label="`Abrir foto ${index + 1} del cliente`">
          <img :src="url" :alt="`Foto ${index + 1} del cliente`" loading="lazy" />
        </a>
      </div>

      <div class="links">
        <a v-if="waLink(ticket)" :href="waLink(ticket)" target="_blank" rel="noopener" class="wa"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Abrir chat</a>
        <router-link v-if="auth.isAdmin" :to="{ name: 'AdminBot', query: { phone: ticket.customerPhone } }" class="ghost">
          <i class="fa-solid fa-robot" aria-hidden="true"></i> Ver conversación del bot
        </router-link>
      </div>

      <TicketActions :ticket="ticket" :saving="saving" :assignees="assignees" :mine="mine" @save="save" />
    </div>
    <template #footer>
      <button type="button" class="ghost" @click="emit('close')">Cerrar</button>
    </template>
  </AppModal>
</template>

<style scoped lang="scss" src="./ticketDetail.scss"></style>
