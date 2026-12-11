<script setup lang="ts">
import { ref } from 'vue'

// Campo del CV: clic o arrastrar y soltar. Solo PDF o Word, máximo 4 MB.
const props = defineProps<{ file: File | null; error?: string; disabled?: boolean }>()
const emit = defineEmits<{ change: [File | null] }>()
const input = ref<HTMLInputElement | null>(null)
const dragging = ref(false)

const pick = (event: Event) => emit('change', (event.target as HTMLInputElement).files?.[0] || null)
const drop = (event: DragEvent) => {
  dragging.value = false
  if (!props.disabled) emit('change', event.dataTransfer?.files?.[0] || null)
}
const clear = () => {
  if (input.value) input.value.value = ''
  emit('change', null)
}
const size = (bytes: number) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`)
</script>

<template>
  <div class="cv-field">
    <label
      class="drop"
      :class="{ 'drop--over': dragging, 'drop--error': error, 'drop--filled': file }"
      @dragover.prevent="dragging = true"
      @dragleave="dragging = false"
      @drop.prevent="drop"
    >
      <input
        id="job-cv"
        ref="input"
        class="drop__input"
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        :disabled="disabled"
        :aria-invalid="Boolean(error)"
        aria-describedby="job-cv-hint"
        @change="pick"
      />
      <i :class="file ? 'fa-solid fa-file-circle-check' : 'fa-solid fa-cloud-arrow-up'" aria-hidden="true"></i>
      <span v-if="file" class="drop__name">{{ file.name }} <small>· {{ size(file.size) }}</small></span>
      <span v-else class="drop__text"><strong>Sube tu CV</strong> o arrástralo aquí</span>
      <span id="job-cv-hint" class="drop__hint">PDF o Word, máximo 4 MB</span>
    </label>
    <button v-if="file && !disabled" type="button" class="cv-field__remove" @click="clear">
      <i class="fa-solid fa-xmark" aria-hidden="true"></i> Quitar archivo
    </button>
    <p v-if="error" class="cv-field__error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped lang="scss">
.cv-field {
  @include stack($space-2);
}

.drop {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-2;
  padding: $space-6 $space-4;
  border: 2px dashed $border-strong;
  border-radius: $radius-md;
  background: $surface-page;
  color: $text-body;
  text-align: center;
  cursor: pointer;
  transition: border-color $duration-base $ease-out, background $duration-base $ease-out;

  i {
    color: $cyan;
    font-size: 1.75rem;
  }

  &:hover,
  &--over {
    border-color: $cyan;
    background: $cyan-wash;
  }

  &:focus-within {
    @include focus-ring;
  }

  &--filled {
    border-style: solid;
    border-color: $ok;
    background: $ok-wash;

    i {
      color: $ok;
    }
  }

  &--error {
    border-color: $danger;
    background: $danger-wash;
  }
}

.drop__input {
  @include visually-hidden;
}

.drop__name {
  color: $text-strong;
  font-weight: $weight-medium;
  word-break: break-all;

  small {
    color: $text-muted;
    font-weight: normal;
  }
}

.drop__hint {
  color: $text-muted;
  font-size: $text-caption;
}

.cv-field__remove {
  @include button-ghost;
  align-self: flex-start;
}

.cv-field__error {
  color: $danger;
  font-size: $text-caption;
}
</style>
