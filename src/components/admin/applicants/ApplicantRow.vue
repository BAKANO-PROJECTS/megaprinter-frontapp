<script setup lang="ts">
// Fila de un postulante: nombre, edad, celular, fecha y estado. Clic abre el detalle.
import type { JobApplication } from '@/services/careers'
import ApplicantStatusBadge from './ApplicantStatusBadge.vue'
import { formatDate, fullName, whatsappLink } from './applicantHelpers'

defineProps<{ app: JobApplication }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <li class="row" :class="{ unread: app.status === 'nuevo' }">
    <button type="button" class="main" @click="emit('open')">
      <span class="name">{{ fullName(app) }}</span>
      <span class="meta">
        <span><i class="fa-solid fa-cake-candles" aria-hidden="true"></i>{{ app.age }} años</span>
        <span><i class="fa-solid fa-mobile-screen" aria-hidden="true"></i>{{ app.phone }}</span>
        <span><i class="fa-regular fa-clock" aria-hidden="true"></i>{{ formatDate(app.createdAt) }}</span>
      </span>
      <span class="exp">{{ app.experience || 'Sin experiencia indicada' }}</span>
    </button>
    <div class="side">
      <ApplicantStatusBadge :status="app.status" />
      <a class="wa" :href="whatsappLink(app)" target="_blank" rel="noopener" :aria-label="`Escribir por WhatsApp a ${fullName(app)}`">
        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
      </a>
    </div>
  </li>
</template>

<style scoped lang="scss">
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-3;
  padding: $space-4 $space-5;
  border-bottom: 1px solid $border-subtle;

  &:last-child {
    border-bottom: 0;
  }

  &.unread {
    box-shadow: inset 3px 0 0 $magenta;

    .name {
      font-weight: $weight-bold;
    }
  }
}

.main {
  @include stack($space-1);
  flex: 1 1 260px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
  @include focus-ring;

  &:hover .name {
    color: $cyan-deep;
  }
}

.name {
  color: $text-strong;
  font-size: $text-body-md;
  font-weight: $weight-semibold;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: $space-1 $space-4;
  color: $text-body;
  font-size: $text-caption;

  i {
    margin-right: 6px;
    color: $text-muted;
  }
}

.exp {
  @include truncate;
  color: $text-muted;
  font-size: $text-caption;
}

.side {
  @include row($space-3);
}

.wa {
  display: inline-grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: $radius-pill;
  background: $whatsapp;
  color: $paper-white;
  font-size: 1.2rem;
  @include focus-ring;
}
</style>
