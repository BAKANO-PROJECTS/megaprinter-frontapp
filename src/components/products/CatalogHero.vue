<template>
  <section class="catalog-hero">
    <p class="eyebrow">Megaprinter Ecuador / Catálogo</p>
    <h1>Compra tecnología<br /><em>con respaldo real.</em></h1>
    <p class="lede">
      Precios en USD, Windows y Office original en laptops seleccionadas, compra segura y
      atención directa por WhatsApp.
    </p>
    <ul class="trust-row">
      <li><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> Compra protegida</li>
      <li><i class="fa-solid fa-store" aria-hidden="true"></i> Atención local</li>
      <li><i class="fa-solid fa-headset" aria-hidden="true"></i> Soporte humano</li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.catalog-hero {
  @include stack($space-5);
  align-items: flex-start;
  padding: calc(72px + #{$space-12}) $gutter $space-12;
  background: $key-900;
  color: $text-on-dark;
}

.eyebrow {
  @include eyebrow($brand-300);
}

h1 {
  @include display-heading($text-hero);

  em {
    color: $brand-300;
  }
}

.lede {
  @include body-text($text-on-dark-muted, $text-body-lg);
  max-width: 52ch;
}

.trust-row {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3 $space-6;
  color: $text-on-dark;
  font-size: $text-caption;
  font-weight: $weight-semibold;

  i {
    margin-right: $space-2;
    color: $brand-300;
  }
}
</style>
