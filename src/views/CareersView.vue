<script setup lang="ts">
import BrandMark from '@/components/BrandMark.vue'
import CvDropField from '@/components/careers/CvDropField.vue'
import { useJobApplication } from '@/composables/careers/useJobApplication'

// Postulaciones públicas: asesor de ventas y atención al cliente.
const { form, cv, errors, sending, sent, serverError, setCv, submit } = useJobApplication()
</script>

<template>
  <main class="jobs-page">
    <section class="card" aria-labelledby="jobs-title">
      <header class="card-head">
        <router-link to="/" aria-label="Ir al inicio de Megaprinter"><BrandMark size="sm" /></router-link>
        <p class="eyebrow">Trabaja con nosotros</p>
      </header>

      <div v-if="sent" class="done" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
        <h1>¡Recibimos tu postulación!</h1>
        <p>Gracias por tu interés en Megaprinter. Revisaremos tu CV y pronto nos pondremos en contacto contigo.</p>
        <router-link to="/" class="primary">Volver al inicio</router-link>
      </div>

      <template v-else>
        <div class="intro">
          <h1 id="jobs-title">Asesor de ventas y atención al cliente</h1>
          <p>Completa tus datos y adjunta tu CV. Toma menos de 2 minutos.</p>
        </div>

        <form class="form" novalidate @submit.prevent="submit">
          <div class="grid">
            <label class="field">
              <span>Nombre</span>
              <input id="job-firstName" v-model="form.firstName" type="text" autocomplete="given-name" maxlength="80" :aria-invalid="Boolean(errors.firstName)" :disabled="sending" />
              <small v-if="errors.firstName" class="error">{{ errors.firstName }}</small>
            </label>
            <label class="field">
              <span>Apellido</span>
              <input id="job-lastName" v-model="form.lastName" type="text" autocomplete="family-name" maxlength="80" :aria-invalid="Boolean(errors.lastName)" :disabled="sending" />
              <small v-if="errors.lastName" class="error">{{ errors.lastName }}</small>
            </label>
            <label class="field">
              <span>Edad</span>
              <input id="job-age" v-model="form.age" type="number" inputmode="numeric" min="16" max="80" :aria-invalid="Boolean(errors.age)" :disabled="sending" />
              <small v-if="errors.age" class="error">{{ errors.age }}</small>
            </label>
            <label class="field">
              <span>Celular</span>
              <input id="job-phone" v-model="form.phone" type="tel" autocomplete="tel" placeholder="099 123 4567" maxlength="30" :aria-invalid="Boolean(errors.phone)" :disabled="sending" />
              <small v-if="errors.phone" class="error">{{ errors.phone }}</small>
            </label>
          </div>

          <label class="field">
            <span>Experiencia previa <em>(opcional)</em></span>
            <textarea v-model="form.experience" rows="4" maxlength="2000" placeholder="Cuéntanos dónde has trabajado en ventas o atención al cliente." :disabled="sending"></textarea>
          </label>

          <div class="field">
            <span>Tu CV</span>
            <CvDropField :file="cv" :error="errors.cv" :disabled="sending" @change="setCv" />
          </div>

          <input v-model="form.website" class="trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />

          <p v-if="serverError" class="server-error" role="alert">
            <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> {{ serverError }}
          </p>

          <button type="submit" class="primary" :disabled="sending">
            <i :class="sending ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-paper-plane'" aria-hidden="true"></i>
            {{ sending ? 'Enviando…' : 'Enviar postulación' }}
          </button>
        </form>
      </template>
    </section>
  </main>
</template>

<style scoped lang="scss">
.jobs-page {
  display: flex;
  min-height: 100vh;
  justify-content: center;
  padding: $space-6 $space-4;
  background: $surface-page;
}

.card {
  @include stack($space-6);
  width: 100%;
  max-width: 640px;
  align-self: flex-start;
  padding: $space-6 $space-5;
  border: 1px solid $border-subtle;
  border-radius: $radius-lg;
  background: $surface-card;
  box-shadow: $shadow-sm;
}

.card-head {
  @include row($space-3);
  flex-wrap: wrap;
  justify-content: space-between;
}

.eyebrow {
  @include eyebrow;
}

h1 {
  color: $text-strong;
  font-family: $font-display;
  font-size: $text-title;
  line-height: 1.15;
}

.intro {
  @include stack($space-2);

  p {
    @include body-text;
  }
}

.form {
  @include stack($space-5);
}

.grid {
  display: grid;
  gap: $space-4;
}

.field {
  @include stack($space-2);

  > span {
    @include field-label;
  }

  em {
    color: $text-muted;
    font-style: normal;
    text-transform: none;
    letter-spacing: 0;
  }

  input,
  textarea {
    @include input-base;
  }

  textarea {
    resize: vertical;
  }

  [aria-invalid='true'] {
    border-color: $danger;
  }
}

.error {
  color: $danger;
  font-size: $text-caption;
}

.trap {
  position: absolute;
  left: -9999px;
}

.server-error {
  padding: $space-3 $space-4;
  border-radius: $radius-sm;
  background: $danger-wash;
  color: $danger;
  font-size: $text-body-sm;
}

.primary {
  @include button-primary;
  justify-content: center;
  text-decoration: none;
}

.done {
  @include stack($space-4);
  align-items: center;
  padding: $space-6 0;
  text-align: center;

  > i {
    color: $ok;
    font-size: 3rem;
  }

  p {
    @include body-text;
    max-width: 44ch;
  }
}

@include from($bp-sm) {
  .jobs-page {
    padding: $space-12 $space-6;
  }

  .card {
    padding: $space-8;
  }

  .grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
