<script setup lang="ts">
// Interruptor general de transferencias con el resumen de cuentas activas.
import SettingsSwitch from './SettingsSwitch.vue'
import { formatDate } from '@/components/admin/orderHelpers'

defineProps<{
  enabled: boolean
  activeCount: number
  updatedBy: string
  updatedAt: string | null
  saving: boolean
}>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <section class="switch-card" :class="{ on: enabled }">
    <span class="switch-icon"><i :class="enabled ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-pause'" aria-hidden="true"></i></span>
    <div class="switch-copy">
      <strong>{{ enabled ? 'Transferencias activas' : 'Transferencias desactivadas' }}</strong>
      <span>
        {{
          enabled
            ? `Se ofrecen ${activeCount} ${activeCount === 1 ? 'cuenta' : 'cuentas'} en la web y en WhatsApp.`
            : 'Ni la web ni el bot ofrecen transferencia. Solo tarjeta (Payphone) o WhatsApp.'
        }}
      </span>
      <small v-if="updatedAt">Último cambio: {{ updatedBy || 'equipo' }} · {{ formatDate(updatedAt) }}</small>
    </div>
    <SettingsSwitch :checked="enabled" label="Aceptar transferencias" size="md" :disabled="saving" @toggle="emit('toggle')" />
  </section>
</template>

<style scoped lang="scss">
.switch-card {
  @include admin-card($space-5);
  @include row($space-4);
  border-left: 4px solid $key-300;

  &.on {
    border-left-color: $ok;
  }
}

.switch-icon {
  display: none;
  width: 44px;
  height: 44px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: $radius-pill;
  background: $surface-sunken;
  color: $text-muted;
  font-size: 1.25rem;

  .on & {
    background: $ok-wash;
    color: $ok;
  }

  @include from($bp-sm) {
    display: flex;
  }
}

.switch-copy {
  @include stack(4px);
  min-width: 0;
  flex: 1;

  strong {
    color: $text-strong;
    font-size: $admin-text-lg;
    font-weight: $weight-bold;
  }

  span {
    color: $text-body;
    font-size: $admin-text-md;
    line-height: $leading-body;
  }

  small {
    @include mono-data($text-muted, $admin-text-xs);
  }
}
</style>
