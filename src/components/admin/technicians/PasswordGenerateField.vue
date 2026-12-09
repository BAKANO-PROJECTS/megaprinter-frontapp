<script setup lang="ts">
// Input de contraseña con botón «Generar» (clave fácil de dictar por teléfono).
import { generatePassword } from './technicianHelpers'

defineProps<{ ariaLabel?: string }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="password-row">
    <div class="input-icon">
      <i class="fa-solid fa-key" aria-hidden="true"></i>
      <input v-model="model" minlength="8" required placeholder="Mínimo 8 caracteres" autocomplete="new-password" :aria-label="ariaLabel" />
    </div>
    <button type="button" class="generate" @click="model = generatePassword()">
      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Generar
    </button>
  </div>
</template>

<style scoped lang="scss">
.password-row {
  display: flex;
  flex: 1 1 100%;
  align-items: stretch;
  gap: $space-2;
}

.input-icon {
  @include admin-input-icon;
  flex: 1;
  min-width: 0;

  input {
    @include input-base;
    padding-left: $space-10;
  }
}

.generate {
  @include button-secondary;
  flex: none;
  min-height: 44px;
  padding: $space-2 $space-3;
  font-size: $admin-text-sm;
}
</style>
