<script setup lang="ts">
// Formulario para dar acceso a un técnico. Edita en sitio el objeto `form` del padre.
import MemberCardHead from '@/components/admin/users/MemberCardHead.vue'
import PasswordGenerateField from './PasswordGenerateField.vue'

defineProps<{
  form: { name: string; phone: string; cedula: string; email: string; password: string }
  saving: boolean
}>()
const emit = defineEmits<{ submit: [] }>()
</script>

<template>
  <form class="create-card" @submit.prevent="emit('submit')">
    <MemberCardHead icon="fa-solid fa-user-plus" eyebrow="Nuevo técnico" title="Dar acceso" />

    <div class="form-body">
      <label class="field">
        <span>Nombre</span>
        <input v-model="form.name" required maxlength="120" placeholder="Nombre y apellido" autocomplete="off" />
      </label>

      <label class="field">
        <span>WhatsApp</span>
        <div class="input-icon">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
          <input v-model="form.phone" type="tel" inputmode="tel" placeholder="0991234567" autocomplete="off" />
        </div>
      </label>

      <label class="field">
        <span>Cédula</span>
        <div class="input-icon">
          <i class="fa-solid fa-id-card" aria-hidden="true"></i>
          <input v-model="form.cedula" inputmode="numeric" maxlength="13" placeholder="0912345678" autocomplete="off" />
        </div>
      </label>

      <label class="field">
        <span>Correo (opcional)</span>
        <div class="input-icon">
          <i class="fa-solid fa-envelope" aria-hidden="true"></i>
          <input v-model="form.email" type="email" placeholder="tecnico@correo.com" autocomplete="off" />
        </div>
      </label>

      <label class="field">
        <span>Contraseña inicial</span>
        <PasswordGenerateField v-model="form.password" />
      </label>

      <p class="security-note">
        <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
        Con al menos uno basta: WhatsApp, cédula o correo. El técnico entra con cualquiera de ellos.
      </p>

      <button type="submit" :disabled="saving" :aria-busy="saving">
        <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-user-check'" aria-hidden="true"></i>
        {{ saving ? 'Creando…' : 'Crear técnico' }}
      </button>
    </div>
  </form>
</template>

<style scoped lang="scss">
.create-card {
  @include admin-card(0);
  overflow: hidden;

  @include from($bp-lg) {
    width: 400px;
    flex: none;
  }
}

.form-body {
  @include stack($space-4);
  padding: $space-5;
}

.field {
  @include admin-field;
}

.input-icon {
  @include admin-input-icon;
}

.security-note {
  @include row($space-2, flex-start);
  padding: $space-3;
  border-radius: $radius-sm;
  background: $cyan-wash;
  color: $cyan-dark;
  font-size: $admin-text-sm;
  line-height: $leading-body;

  i {
    margin-top: 3px;
    color: $cyan-deep;
  }
}

.form-body > button {
  @include button-primary;
  min-height: 48px;
  font-size: $admin-text-md;
}
</style>
