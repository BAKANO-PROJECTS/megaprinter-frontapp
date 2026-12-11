<script setup lang="ts">
// Detalle del postulante: datos, experiencia, CV, contacto y estado.
import AppModal from '@/components/ui/AppModal.vue'
import type { ApplicationStatus, JobApplication } from '@/services/careers'
import { STATUS_META, STATUS_ORDER, formatDate, fullName, whatsappLink } from './applicantHelpers'

defineProps<{ app: JobApplication | null; savingStatus: boolean; openingCv: boolean }>()
const emit = defineEmits<{ close: []; status: [ApplicationStatus]; cv: [] }>()
</script>

<template>
  <AppModal :open="Boolean(app)" :title="app ? fullName(app) : ''" eyebrow="Postulante" size="md" @close="emit('close')">
    <div v-if="app" class="detail">
      <dl class="facts">
        <div><dt>Cargo</dt><dd>{{ app.position }}</dd></div>
        <div><dt>Edad</dt><dd>{{ app.age }} años</dd></div>
        <div><dt>Celular</dt><dd>{{ app.phone }}</dd></div>
        <div><dt>Recibido</dt><dd>{{ formatDate(app.createdAt) }}</dd></div>
      </dl>

      <section class="block">
        <h3>Experiencia previa</h3>
        <p class="exp">{{ app.experience || 'No indicó experiencia previa.' }}</p>
      </section>

      <div class="actions">
        <button type="button" class="btn btn--primary" :disabled="openingCv" @click="emit('cv')">
          <i :class="openingCv ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-file-lines'" aria-hidden="true"></i> Ver CV
        </button>
        <a class="btn btn--wa" :href="whatsappLink(app)" target="_blank" rel="noopener" @click="emit('status', 'contactado')">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp
        </a>
        <a class="btn" :href="`tel:${app.phone.replace(/\s/g, '')}`" @click="emit('status', 'contactado')">
          <i class="fa-solid fa-phone" aria-hidden="true"></i> Llamar
        </a>
      </div>

      <section class="block">
        <h3>Estado</h3>
        <div class="statuses" role="radiogroup" aria-label="Estado del postulante">
          <button
            v-for="key in STATUS_ORDER"
            :key="key"
            type="button"
            role="radio"
            class="pill"
            :class="{ active: app.status === key }"
            :aria-checked="app.status === key"
            :disabled="savingStatus"
            @click="emit('status', key)"
          >
            <i :class="STATUS_META[key].icon" aria-hidden="true"></i>{{ STATUS_META[key].label }}
          </button>
        </div>
      </section>
    </div>
  </AppModal>
</template>

<style scoped lang="scss">
.detail {
  @include stack($space-5);
}

.facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $space-3;
  margin: 0;

  dt {
    @include field-label;
  }

  dd {
    margin: $space-1 0 0;
    color: $text-strong;
    font-size: $text-body-md;
  }
}

.block {
  @include stack($space-2);

  h3 {
    @include field-label;
  }
}

.exp {
  padding: $space-3 $space-4;
  border-radius: $radius-sm;
  background: $surface-page;
  color: $text-strong;
  white-space: pre-line;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.btn {
  @include button-secondary;
  text-decoration: none;

  &--primary {
    @include button-primary;
  }

  &--wa {
    @include button-whatsapp;
  }
}

.statuses {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.pill {
  @include admin-pill;

  &.active {
    border-color: $cyan;
    background: $cyan-wash;
    color: $cyan-dark;
  }
}
</style>
