<script setup lang="ts">
import type { BankDetails } from '@/services/orders'

// Datos de la cuenta elegida para transferir, con botones para copiar número y monto.
defineProps<{ bank: BankDetails; total: number; copied: string }>()
const emit = defineEmits<{ copy: [label: string, value: string] }>()

const money = (value: number) => `$${value.toFixed(2)}`
</script>

<template>
  <section class="bank" aria-label="Datos de la cuenta">
    <p class="section-title">
      <span class="bank-logo">
        <img v-if="bank.logoUrl" :src="bank.logoUrl" alt="" />
        <i v-else class="fa-solid fa-building-columns" aria-hidden="true"></i>
      </span>
      Transfiere a esta cuenta
    </p>
    <dl>
      <div v-if="bank.bank"><dt>Banco</dt><dd>{{ bank.bank }}</dd></div>
      <div v-if="bank.accountType"><dt>Tipo</dt><dd>Cuenta {{ bank.accountType }}</dd></div>
      <div>
        <dt>Número</dt>
        <dd class="copyable">
          <span class="mono">{{ bank.accountNumber }}</span>
          <button type="button" @click="emit('copy', 'cuenta', bank.accountNumber)">
            <i :class="copied === 'cuenta' ? 'fa-solid fa-check' : 'fa-regular fa-copy'" aria-hidden="true"></i>
            {{ copied === 'cuenta' ? 'Copiado' : 'Copiar' }}
          </button>
        </dd>
      </div>
      <div v-if="bank.accountHolder"><dt>Titular</dt><dd>{{ bank.accountHolder }}</dd></div>
      <div v-if="bank.holderId"><dt>RUC / Cédula</dt><dd class="mono">{{ bank.holderId }}</dd></div>
      <div>
        <dt>Monto exacto</dt>
        <dd class="copyable">
          <span class="mono strong">{{ money(total) }}</span>
          <button type="button" @click="emit('copy', 'monto', total.toFixed(2))">
            <i :class="copied === 'monto' ? 'fa-solid fa-check' : 'fa-regular fa-copy'" aria-hidden="true"></i>
            {{ copied === 'monto' ? 'Copiado' : 'Copiar' }}
          </button>
        </dd>
      </div>
    </dl>
  </section>
</template>

<style scoped lang="scss">
.bank {
  @include stack($space-3);
  padding: $space-4;
  border: 1px solid $cyan-mist;
  border-radius: $radius-md;
  background: $cyan-wash;

  dl {
    @include stack($space-2);
  }

  dl > div {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: $space-1 $space-3;
  }

  dt {
    @include field-label;
  }

  dd {
    min-width: 0;
    font-size: $text-body-sm;
    text-align: right;
  }
}

.section-title {
  @include row($space-2);
  font-weight: $weight-semibold;
}

.bank-logo {
  display: flex;
  width: 28px;
  height: 28px;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-sm;
  background: $paper-white;
  color: $text-muted;

  img {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
}

.copyable {
  @include row($space-2);
  justify-content: flex-end;

  button {
    @include row($space-1);
    padding: $space-1 $space-2;
    border: 1px solid $border-subtle;
    border-radius: $radius-xs;
    background: $surface-card;
    color: $text-body;
    font-size: $text-eyebrow;
    cursor: pointer;
    @include focus-ring;
  }
}

.mono {
  @include mono-data($text-strong, $text-body-sm);

  &.strong {
    font-weight: $weight-semibold;
  }
}
</style>
