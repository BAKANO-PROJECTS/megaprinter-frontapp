<script setup lang="ts">
import AppSelect from '@/components/ui/AppSelect.vue'
import type { LessonKind } from '@/services/learning'

// Enseñarle algo a Mila a mano: tipo de lección y texto.
defineProps<{ adding: boolean }>()
const kind = defineModel<LessonKind>('kind', { required: true })
const text = defineModel<string>('text', { required: true })
const emit = defineEmits<{ submit: [] }>()

const KIND_OPTIONS: Array<{ value: LessonKind; label: string; icon: string }> = [
  { value: 'frase', label: 'Cómo lo dicen los clientes', icon: 'fa-solid fa-comment-dots' },
  { value: 'respuesta', label: 'Cómo responder algo', icon: 'fa-solid fa-reply' },
  { value: 'evitar', label: 'Algo que no debe hacer', icon: 'fa-solid fa-ban' },
]
</script>

<template>
  <form class="new-lesson" @submit.prevent="emit('submit')">
    <h3>Enseñarle algo a Mila</h3>
    <div class="field">
      <span>Tipo</span>
      <AppSelect
        :model-value="kind"
        :options="KIND_OPTIONS"
        :searchable="false"
        aria-label="Tipo de lección"
        @update:model-value="kind = $event as LessonKind"
      />
    </div>
    <label class="field">
      <span>Lección</span>
      <textarea
        v-model="text"
        rows="3"
        maxlength="320"
        placeholder="Cuando dicen “la de tanque” se refieren a impresoras de tinta continua."
      ></textarea>
    </label>
    <button type="submit" class="primary" :disabled="adding">
      <i :class="adding ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-plus'" aria-hidden="true"></i> Agregar
    </button>
  </form>
</template>

<style scoped lang="scss">
.new-lesson {
  @include admin-card($space-5);
  @include stack($space-3);

  h3 {
    color: $text-strong;
    font-size: $admin-text-md;
    font-weight: $weight-bold;
  }
}

.field {
  @include admin-field;
  min-width: 0;
  margin: 0;
}

.primary {
  @include button-primary;
  align-self: flex-start;
  flex: none;
  box-shadow: none;
}
</style>
