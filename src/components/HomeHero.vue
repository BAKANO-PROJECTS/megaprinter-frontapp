<script setup lang="ts">
import { brand } from '@/config/brand'
import HeroTicket from '@/components/home/HeroTicket.vue'

/**
 * El hero es una orden de servicio: el artefacto que el cliente recibe cuando
 * deja un equipo en el taller. Explica el proceso —que es el argumento de
 * venta— en lugar de mostrar una foto de banco de imagenes.
 */
</script>

<template>
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy" data-hero-copy>
        <p class="eyebrow">
          <span class="reg" aria-hidden="true"></span>
          Taller técnico · Guayaquil · desde {{ brand.foundedYear }}
        </p>

        <h1>Tu equipo parado<br />cuesta más que<br /><em>repararlo.</em></h1>

        <p class="lede">
          Diagnosticamos impresoras y laptops en el taller, te decimos qué falla y cuánto cuesta
          antes de tocar nada.
        </p>

        <div class="hero-actions">
          <router-link to="/repairs" class="cta-primary">
            Agendar diagnóstico <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </router-link>
          <router-link to="/products" class="cta-ghost">Ver equipos en venta</router-link>
        </div>

        <dl class="proof">
          <div><dt>Respuesta</dt><dd>24 h</dd></div>
          <div><dt>Diagnóstico</dt><dd>Sin costo</dd></div>
          <div><dt>Presupuesto</dt><dd>Antes de intervenir</dd></div>
        </dl>
      </div>

      <HeroTicket />
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero {
  @include halftone(0.045);
  padding: calc(72px + #{$space-12}) $gutter $space-16;
  background: $key-900;
  color: $text-on-dark;
}

.hero-inner {
  @include container;
  display: flex;
  flex-direction: column;
  gap: $space-12;
  padding-inline: 0;
}

/* --------------------------------------------------------------- Discurso */
.hero-copy {
  @include stack($space-6);
  align-items: flex-start;
  max-width: 640px;
}

.eyebrow {
  @include eyebrow($cyan-soft);
}

.reg {
  @include registration-mark(14px, $cyan);
  flex: none;
}

h1 {
  @include display-heading($text-hero);
  color: $text-on-dark;

  em {
    color: $cyan;
  }
}

.lede {
  @include body-text($text-on-dark-muted, $text-body-lg);
  max-width: 46ch;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

.cta-primary {
  @include button-primary;
  padding: $space-4 $space-6;
}

.cta-ghost {
  @include button-on-dark;
  padding: $space-4 $space-6;
}

.proof {
  display: flex;
  flex-wrap: wrap;
  gap: $space-6 $space-8;
  padding-top: $space-5;
  border-top: 1px solid $border-on-dark;
  width: 100%;

  div {
    @include stack($space-1);
  }

  dt {
    @include mono-data($key-300, $text-eyebrow);
    text-transform: uppercase;
    letter-spacing: $tracking-eyebrow;
  }

  dd {
    color: $text-on-dark;
    font-family: $font-display;
    font-size: 1.0625rem;
    font-weight: $weight-semibold;
  }
}

@include from($bp-lg) {
  .hero {
    padding-block: calc(72px + #{$space-16}) $space-20;
  }

  .hero-inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: $space-16;
  }
}
</style>
