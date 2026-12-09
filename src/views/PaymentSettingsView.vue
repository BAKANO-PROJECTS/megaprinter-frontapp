<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import BankAccountCard from '@/components/admin/settings/BankAccountCard.vue'
import BankAccountFormModal from '@/components/admin/settings/BankAccountFormModal.vue'
import PaymentSettingsSkeleton from '@/components/admin/settings/PaymentSettingsSkeleton.vue'
import TransferSwitchCard from '@/components/admin/settings/TransferSwitchCard.vue'
import WhatsappPreview from '@/components/admin/settings/WhatsappPreview.vue'
import { transferPreview } from '@/components/admin/settings/whatsappPreview'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { usePaymentSettings } from '@/composables/admin/usePaymentSettings'
import type { BankAccount } from '@/services/settings'

/**
 * Cuentas para transferencias. Encendido, la web y el bot ofrecen transferir;
 * el bot pregunta a qué banco y solo envía la cuenta que el cliente elige.
 */

useAdminEntrance()
const {
  loading,
  loadError,
  saving,
  notice,
  enabled,
  accounts,
  knownBanks,
  updatedBy,
  updatedAt,
  activeAccounts,
  load,
  toggleEnabled,
  toggleAccount,
  removeAccount,
  saveAccount,
} = usePaymentSettings()

const editing = ref<number | null>(null)
const formOpen = ref(false)

const openForm = (index: number | null) => {
  editing.value = index
  formOpen.value = true
}

const submitForm = async (account: BankAccount) => {
  if (await saveAccount(account, editing.value)) formOpen.value = false
}

const preview = computed(() => transferPreview(activeAccounts.value))

onMounted(load)
</script>

<template>
  <div class="payments-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-building-columns" aria-hidden="true"></i> Métodos de pago</p>
        <h1>Pagos por transferencia</h1>
        <p>Carga las cuentas, actívalas o páusalas. El bot pregunta a qué banco prefiere el cliente y solo le envía esa cuenta.</p>
      </div>
      <button type="button" class="add" :disabled="saving || loading || !!loadError" @click="openForm(null)">
        <i class="fa-solid fa-plus" aria-hidden="true"></i> Agregar cuenta
      </button>
    </header>

    <Transition name="fade">
      <p v-if="notice" class="notice ok" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>{{ notice }}
      </p>
    </Transition>

    <PaymentSettingsSkeleton v-if="loading" />

    <StatePanel
      v-else-if="loadError"
      kind="error"
      title="No pudimos cargar la configuración"
      :message="loadError"
      @retry="load"
    />

    <template v-else>
      <TransferSwitchCard
        :enabled="enabled"
        :active-count="activeAccounts.length"
        :updated-by="updatedBy"
        :updated-at="updatedAt"
        :saving="saving"
        data-admin-reveal
        @toggle="toggleEnabled"
      />

      <section class="workspace" data-admin-reveal>
        <div class="accounts">
          <header class="section-head">
            <h2>Cuentas de destino</h2>
            <span class="count">{{ activeAccounts.length }} de {{ accounts.length }} activas</span>
          </header>

          <StatePanel
            v-if="!accounts.length"
            title="Todavía no hay cuentas"
            message="Agrega la primera para activar las transferencias."
            icon="fa-solid fa-building-columns"
          >
            <button type="button" class="add add--center" :disabled="saving" @click="openForm(null)">
              <i class="fa-solid fa-plus" aria-hidden="true"></i> Agregar cuenta
            </button>
          </StatePanel>

          <div v-else class="account-list">
            <BankAccountCard
              v-for="(account, index) in accounts"
              :key="account.id || index"
              :account="account"
              :saving="saving"
              @toggle="toggleAccount(index)"
              @edit="openForm(index)"
              @remove="removeAccount(index)"
            />
          </div>
        </div>

        <WhatsappPreview
          :messages="preview"
          empty-text="Activa al menos una cuenta para ver el mensaje."
          hint="El cliente envía la foto del comprobante y aparece en Pedidos como «Comprobante por revisar». El pago lo aprueba siempre una persona del equipo."
        />
      </section>
    </template>

    <BankAccountFormModal
      :open="formOpen"
      :index="editing"
      :accounts="accounts"
      :known-banks="knownBanks"
      :saving="saving"
      @close="formOpen = false"
      @submit="submitForm"
    />
  </div>
</template>

<style scoped lang="scss">
.payments-page {
  @include admin-page;
}

.page-header {
  @include admin-header;
  margin-bottom: 0;
}

.eyebrow {
  @include admin-eyebrow;
}

.notice {
  @include admin-notice;
}

.add {
  @include button-primary;
  align-self: flex-start;
  flex: none;
  box-shadow: none;
}

.add--center {
  align-self: center;
}

.workspace {
  @include stack($space-6);
}

.accounts {
  @include stack($space-3);
  min-width: 0;
}

.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: $space-2;

  h2 {
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
  }

  .count {
    @include mono-data($text-muted, $admin-text-xs);
  }
}

.account-list {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
}

@include from($bp-lg) {
  .workspace {
    flex-direction: row;
    align-items: flex-start;
  }

  .accounts {
    flex: 1;
  }
}
</style>
