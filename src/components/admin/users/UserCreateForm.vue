<script setup lang="ts">
// Formulario para crear un acceso interno. Edita en sitio el objeto `form` del padre.
import MemberCardHead from './MemberCardHead.vue'

defineProps<{ form: { name: string; email: string; password: string }; saving: boolean }>()
const emit = defineEmits<{ submit: [] }>()
</script>

<template>
  <form class="create-card" @submit.prevent="emit('submit')">
    <MemberCardHead icon="fa-solid fa-user-plus" eyebrow="Nuevo acceso" title="Invitar al equipo" />

    <div class="form-body">
      <label class="field">
        <span>Nombre completo</span>
        <input v-model="form.name" required placeholder="Nombre y apellido" autocomplete="name" />
      </label>

      <label class="field">
        <span>Correo corporativo</span>
        <div class="input-icon">
          <i class="fa-solid fa-envelope" aria-hidden="true"></i>
          <input v-model="form.email" type="email" required placeholder="equipo@megaprinter.ec" autocomplete="email" />
        </div>
      </label>

      <label class="field">
        <span>Contraseña temporal</span>
        <div class="input-icon">
          <i class="fa-solid fa-key" aria-hidden="true"></i>
          <input v-model="form.password" type="password" minlength="8" required placeholder="Mínimo 8 caracteres" autocomplete="new-password" />
        </div>
      </label>

      <p class="security-note">
        <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
        Comparte la contraseña temporal por un canal seguro.
      </p>

      <button type="submit" :disabled="saving" :aria-busy="saving">
        <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-paper-plane'" aria-hidden="true"></i>
        {{ saving ? 'Creando…' : 'Crear acceso' }}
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
