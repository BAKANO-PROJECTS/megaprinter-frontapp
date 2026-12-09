<script setup lang="ts">
// Modal para agregar o editar una cuenta bancaria de destino.
import { computed, reactive, watch } from 'vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import type { BankAccount, KnownBank } from '@/services/settings'

const props = defineProps<{
  open: boolean
  /** Posición de la cuenta que se edita; null para agregar una nueva. */
  index: number | null
  accounts: BankAccount[]
  knownBanks: KnownBank[]
  saving: boolean
}>()
const emit = defineEmits<{ close: []; submit: [account: BankAccount] }>()

const ACCOUNT_TYPES = [
  { value: 'de ahorros', label: 'Ahorros' },
  { value: 'corriente', label: 'Corriente' },
]

const form = reactive<BankAccount>({
  bankCode: 'pichincha',
  bank: '',
  accountType: 'de ahorros',
  accountNumber: '',
  accountHolder: '',
  holderId: '',
  logoUrl: '',
  active: true,
})

const bankOptions = computed(() =>
  [...props.knownBanks, { code: 'otro', name: 'Otro banco', logoUrl: '' }].map((bank) => ({
    value: bank.code,
    label: bank.name,
    icon: bank.code === 'otro' ? 'fa-solid fa-plus' : 'fa-solid fa-building-columns',
  })),
)
const formLogo = computed(() => form.logoUrl || props.knownBanks.find((bank) => bank.code === form.bankCode)?.logoUrl || '')

const fill = () => {
  const base = props.index === null ? null : props.accounts[props.index]
  // Al agregar, se repite el titular de la ultima cuenta (suele ser el mismo).
  const last = props.accounts.at(-1)
  Object.assign(form, {
    id: base?.id,
    bankCode: base?.bankCode ?? 'pichincha',
    bank: base?.bankCode === 'otro' ? base.bank : '',
    accountType: base?.accountType ?? 'de ahorros',
    accountNumber: base?.accountNumber ?? '',
    accountHolder: base?.accountHolder ?? last?.accountHolder ?? '',
    holderId: base?.holderId ?? last?.holderId ?? '',
    logoUrl: base && !props.knownBanks.some((bank) => bank.logoUrl === base.logoUrl) ? base.logoUrl : '',
    active: base?.active ?? true,
  })
}

watch(
  () => props.open,
  (open) => {
    if (open) fill()
  },
)

const submit = () => {
  const known = props.knownBanks.find((bank) => bank.code === form.bankCode)
  emit('submit', { ...form, bank: known ? known.name : form.bank.trim() })
}
</script>

<template>
  <AppModal
    :open="open"
    size="md"
    :eyebrow="index === null ? 'Nueva cuenta' : 'Editar cuenta'"
    :title="index === null ? 'Agregar cuenta bancaria' : 'Datos de la cuenta'"
    @close="emit('close')"
  >
    <form id="account-form" class="account-form" @submit.prevent="submit">
      <div class="field">
        <span>Banco</span>
        <AppSelect
          v-model="form.bankCode"
          :options="bankOptions"
          icon="fa-solid fa-building-columns"
          aria-label="Banco"
          searchable
          search-placeholder="Buscar banco…"
        />
      </div>

      <label v-if="form.bankCode === 'otro'" class="field">
        <span>Nombre del banco o cooperativa</span>
        <input v-model="form.bank" required maxlength="80" placeholder="Cooperativa Andalucía" />
      </label>

      <fieldset class="field">
        <span>Tipo de cuenta</span>
        <div class="choices">
          <label v-for="type in ACCOUNT_TYPES" :key="type.value" class="choice" :class="{ active: form.accountType === type.value }">
            <input v-model="form.accountType" type="radio" name="account-type" :value="type.value" class="visually-hidden" />
            {{ type.label }}
          </label>
        </div>
      </fieldset>

      <label class="field">
        <span>Número de cuenta</span>
        <input v-model="form.accountNumber" required inputmode="numeric" maxlength="30" placeholder="2203005219" />
      </label>
      <label class="field">
        <span>Titular</span>
        <input v-model="form.accountHolder" required maxlength="100" placeholder="Nombre del titular" />
      </label>
      <label class="field">
        <span>RUC o cédula del titular</span>
        <input v-model="form.holderId" inputmode="numeric" maxlength="13" placeholder="1314709419" />
      </label>
      <label class="field">
        <span>Logo (opcional, URL https)</span>
        <div class="logo-row">
          <span class="logo">
            <img v-if="formLogo" :src="formLogo" alt="" />
            <i v-else class="fa-solid fa-building-columns" aria-hidden="true"></i>
          </span>
          <input v-model="form.logoUrl" type="url" maxlength="500" placeholder="Se usa el logo del banco automáticamente" />
        </div>
      </label>
    </form>
    <template #footer>
      <button type="button" class="ghost" @click="emit('close')">Cancelar</button>
      <button type="submit" form="account-form" class="primary" :disabled="saving">
        <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'" aria-hidden="true"></i>
        {{ saving ? 'Guardando…' : 'Guardar cuenta' }}
      </button>
    </template>
  </AppModal>
</template>

<style scoped lang="scss">
.account-form {
  @include stack($space-5);
}

.field {
  @include admin-field;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.choices {
  display: flex;
  gap: $space-2;
}

.choice {
  position: relative;
  flex: 1;
  min-height: 48px;
  padding: $space-3;
  border: 1px solid $border-strong;
  border-radius: $radius-md;
  color: $text-body;
  font-size: $admin-text-md;
  text-align: center;
  cursor: pointer;

  &:hover {
    border-color: $cyan-soft;
  }

  &.active {
    border-color: $cyan;
    background: $cyan-wash;
    box-shadow: inset 0 0 0 1px $cyan;
    color: $text-strong;
    font-weight: $weight-semibold;
  }

  &:focus-within {
    outline: 2px solid $cyan;
    outline-offset: 2px;
  }
}

.logo-row {
  @include row($space-2);

  input {
    flex: 1;
    min-width: 0;
  }
}

.logo {
  display: flex;
  width: 44px;
  height: 44px;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $paper-white;
  color: $text-muted;

  img {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }
}

.ghost {
  @include button-secondary;
}

.primary {
  @include button-primary;
}
</style>
