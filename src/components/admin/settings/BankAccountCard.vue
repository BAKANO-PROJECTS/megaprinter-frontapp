<script setup lang="ts">
// Tarjeta de una cuenta de destino: datos, interruptor y acciones.
import SettingsSwitch from './SettingsSwitch.vue'
import type { BankAccount } from '@/services/settings'

defineProps<{ account: BankAccount; saving: boolean }>()
const emit = defineEmits<{ toggle: []; edit: []; remove: [] }>()
</script>

<template>
  <article class="account" :class="{ paused: !account.active }">
    <div class="account-top">
      <span class="logo">
        <img v-if="account.logoUrl" :src="account.logoUrl" :alt="`Logo de ${account.bank}`" loading="lazy" />
        <i v-else class="fa-solid fa-building-columns" aria-hidden="true"></i>
      </span>
      <div class="account-title">
        <strong>{{ account.bank }}</strong>
        <span class="type">Cuenta {{ account.accountType || '—' }}</span>
      </div>
      <span class="state-badge" :class="{ on: account.active }">{{ account.active ? 'Activa' : 'Pausada' }}</span>
    </div>

    <p class="number">{{ account.accountNumber }}</p>
    <p class="holder">
      <i class="fa-regular fa-user" aria-hidden="true"></i>
      <span>{{ account.accountHolder }}<template v-if="account.holderId"> · {{ account.holderId }}</template></span>
    </p>

    <footer class="account-actions">
      <label class="toggle-label">
        <SettingsSwitch
          :checked="account.active"
          :label="`${account.active ? 'Pausar' : 'Activar'} ${account.bank}`"
          :disabled="saving"
          @toggle="emit('toggle')"
        />
        <span aria-hidden="true">{{ account.active ? 'El bot la ofrece' : 'No se ofrece' }}</span>
      </label>
      <div class="icons">
        <button type="button" class="icon" :aria-label="`Editar ${account.bank}`" title="Editar" :disabled="saving" @click="emit('edit')">
          <i class="fa-solid fa-pen" aria-hidden="true"></i>
        </button>
        <button type="button" class="icon danger" :aria-label="`Eliminar ${account.bank}`" title="Eliminar" :disabled="saving" @click="emit('remove')">
          <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
        </button>
      </div>
    </footer>
  </article>
</template>

<style scoped lang="scss">
.account {
  @include admin-card($space-5);
  @include stack($space-3);
  flex: 1 1 280px;
  min-width: 0;
  transition: border-color $duration-base $ease-out, box-shadow $duration-base $ease-out, opacity $duration-base $ease-out;

  @media (hover: hover) {
    &:hover {
      border-color: $border-strong;
      box-shadow: $shadow-sm;
    }
  }

  &.paused {
    background: $surface-page;

    .logo,
    .account-title,
    .number,
    .holder {
      opacity: 0.55;
    }
  }
}

.account-top {
  @include row($space-3);
}

.logo {
  display: flex;
  width: 48px;
  height: 48px;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid $border-subtle;
  border-radius: $radius-md;
  background: $paper-white;
  color: $text-muted;

  img {
    width: 32px;
    height: 32px;
    object-fit: contain;
  }
}

.account-title {
  @include stack(2px);
  min-width: 0;
  flex: 1;

  strong {
    @include truncate;
    color: $text-strong;
    font-size: $admin-text-base;
    font-weight: $weight-bold;
  }

  .type {
    color: $text-body;
    font-size: $admin-text-sm;
  }
}

.state-badge {
  @include admin-badge($text-muted, $surface-sunken);
  flex: none;

  &.on {
    background: $ok-wash;
    color: $ok;
  }
}

.number {
  @include mono-data($text-strong, 1.25rem);
  font-weight: $weight-medium;
  letter-spacing: 0.06em;
  overflow-wrap: anywhere;
}

.holder {
  @include row($space-2, flex-start);
  color: $text-body;
  font-size: $admin-text-sm;

  i {
    margin-top: 3px;
    color: $text-muted;
  }
}

.account-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
  margin-top: $space-1;
  padding-top: $space-3;
  border-top: 1px solid $border-subtle;
}

.toggle-label {
  @include row($space-2);
  color: $text-body;
  font-size: $admin-text-sm;
}

.icons {
  @include row($space-1);
}

.icon {
  @include button-ghost($text-muted);
  width: 44px;
  height: 44px;
  padding: 0;

  &:hover:not(:disabled) {
    color: $text-strong;
  }

  &.danger:hover:not(:disabled) {
    background: $danger-100;
    color: $danger-500;
  }
}
</style>
