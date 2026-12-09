<script setup lang="ts">
import type { TransferReceipt } from '@/services/orders'
import { formatDate, formatMoney } from '@/components/admin/orderHelpers'

// Un comprobante de transferencia con la lectura automática (monto, cuenta, referencia).
defineProps<{ receipt: TransferReceipt; latest: boolean; alt: string }>()

const isPdf = (url: string) => /\.pdf($|\?)|\/raw\/upload\//i.test(url)
const check = (value: boolean | null | undefined) => (value === true ? 'ok' : value === false ? 'bad' : 'unknown')
const checkLabel = (value: boolean | null | undefined, yes: string, no: string) =>
  value === true ? yes : value === false ? no : 'Sin lectura'
</script>

<template>
  <article class="receipt">
    <a :href="receipt.url" target="_blank" rel="noopener" class="receipt-media">
      <span v-if="isPdf(receipt.url)" class="pdf"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Ver PDF</span>
      <img v-else :src="receipt.url" :alt="alt" loading="lazy" />
    </a>
    <div class="receipt-copy">
      <p class="receipt-meta">
        {{ latest ? 'Último comprobante' : 'Anterior' }} · {{ receipt.via === 'web' ? 'Web' : 'WhatsApp' }} ·
        {{ formatDate(receipt.receivedAt) }}
      </p>
      <template v-if="receipt.analysis?.summary">
        <p class="receipt-summary">
          <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>{{ receipt.analysis.summary }}
        </p>
        <ul class="checks">
          <li :class="check(receipt.analysis.amountMatches)">
            {{ checkLabel(receipt.analysis.amountMatches, 'Monto coincide', 'Monto distinto') }}
            <span v-if="receipt.analysis.detectedAmount != null"> ({{ formatMoney(receipt.analysis.detectedAmount) }})</span>
          </li>
          <li :class="check(receipt.analysis.accountMatches)">
            {{ checkLabel(receipt.analysis.accountMatches, 'Cuenta destino coincide', 'Otra cuenta destino') }}
          </li>
          <li v-if="receipt.analysis.detectedReference" class="unknown">Ref. {{ receipt.analysis.detectedReference }}</li>
        </ul>
      </template>
      <p v-else class="receipt-summary muted">Sin lectura automática: revisa la imagen.</p>
    </div>
  </article>
</template>

<style scoped lang="scss">
.receipt {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  padding: $space-3;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $surface-page;
}

.receipt-media {
  display: flex;
  max-height: 260px;
  overflow: hidden;
  border-radius: $radius-xs;
  background: $surface-sunken;
  @include focus-ring;

  img {
    width: 100%;
    max-height: 260px;
    object-fit: contain;
  }

  .pdf {
    @include row($space-2);
    padding: $space-6;
    color: $text-strong;
    font-weight: $weight-semibold;
  }
}

.receipt-copy {
  @include stack($space-2);
  min-width: 0;
}

.receipt-meta {
  color: $text-muted;
  font-size: $admin-text-sm;
}

.receipt-summary {
  @include row($space-2, flex-start);
  font-size: $admin-text-md;

  i {
    margin-top: 3px;
    color: $brand-500;
  }

  &.muted {
    color: $text-muted;
  }
}

.checks {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;

  li {
    @include admin-badge;
  }

  .ok {
    background: $success-100;
    color: $success-500;
  }

  .bad {
    background: $danger-100;
    color: $danger-500;
  }
}

@include from($bp-md) {
  .receipt {
    flex-direction: row;
    align-items: flex-start;
  }

  .receipt-media {
    width: 180px;
    flex: none;
  }
}
</style>
