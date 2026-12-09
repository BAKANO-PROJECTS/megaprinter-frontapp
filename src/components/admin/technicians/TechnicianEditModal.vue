<script setup lang="ts">
// Modal para editar los datos de un técnico y cambiar su contraseña.
import AppModal from '@/components/ui/AppModal.vue'
import type { InternalUser } from '@/services/users'
import PasswordGenerateField from './PasswordGenerateField.vue'

defineProps<{
  tech: InternalUser | null
  form: { name: string; phone: string; cedula: string; email: string }
  saving: boolean
}>()
const password = defineModel<string>('password', { required: true })
const emit = defineEmits<{ close: []; save: []; savePassword: [] }>()
</script>

<template>
  <AppModal :open="!!tech" eyebrow="Técnico" :title="tech?.name ?? ''" @close="emit('close')">
    <div v-if="tech" class="edit">
      <form class="edit-form" @submit.prevent="emit('save')">
        <label class="field">
          <span>Nombre</span>
          <input v-model="form.name" required maxlength="120" />
        </label>
        <label class="field">
          <span>WhatsApp</span>
          <input v-model="form.phone" type="tel" inputmode="tel" placeholder="0991234567" />
        </label>
        <label class="field">
          <span>Cédula</span>
          <input v-model="form.cedula" inputmode="numeric" maxlength="13" placeholder="0912345678" />
        </label>
        <label class="field">
          <span>Correo</span>
          <input v-model="form.email" type="email" placeholder="Opcional" />
        </label>
        <button type="submit" class="primary" :disabled="saving">
          <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'" aria-hidden="true"></i> Guardar datos
        </button>
      </form>

      <form class="edit-form password" @submit.prevent="emit('savePassword')">
        <p class="eyebrow">Nueva contraseña</p>
        <PasswordGenerateField v-model="password" aria-label="Nueva contraseña" />
        <button type="submit" class="ghost-btn" :disabled="saving">
          <i class="fa-solid fa-rotate" aria-hidden="true"></i> Cambiar contraseña
        </button>
      </form>
    </div>
    <template #footer>
      <button type="button" class="ghost-btn" @click="emit('close')">Cerrar</button>
    </template>
  </AppModal>
</template>

<style scoped lang="scss">
.edit {
  @include stack($space-6);
}

.eyebrow {
  @include admin-eyebrow;
  flex: 1 1 100%;
}

.field {
  @include admin-field;
}

// .field ocupa toda la fila en el celular y comparte fila desde tablet.
.edit-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: $space-3;

  .field {
    flex: 1 1 220px;
  }

  &.password {
    padding-top: $space-5;
    border-top: 1px solid $border-subtle;
  }
}

.primary {
  @include button-primary;
  margin-left: auto;
}

.ghost-btn {
  @include button-secondary;
}
</style>
