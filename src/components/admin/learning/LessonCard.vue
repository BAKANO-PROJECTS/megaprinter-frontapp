<script setup lang="ts">
import type { Lesson, LessonKind, LessonStatus } from '@/services/learning'

// Una lección de Mila: tipo, texto (editable), ejemplo y acciones según su estado.
defineProps<{ lesson: Lesson; editing: boolean }>()
const draft = defineModel<string>('draft', { required: true })
const emit = defineEmits<{
  status: [lesson: Lesson, status: LessonStatus]
  edit: [lesson: Lesson]
  save: [lesson: Lesson]
  cancel: []
  remove: [lesson: Lesson]
}>()

const KIND_LABEL: Record<LessonKind, string> = { frase: 'Cómo lo dicen', respuesta: 'Cómo responder', evitar: 'No repetir' }
</script>

<template>
  <article class="lesson">
    <div class="lesson-top">
      <span class="kind" :class="lesson.kind">{{ KIND_LABEL[lesson.kind] }}</span>
      <span class="meta">
        {{ lesson.source === 'manual' ? `Escrita por ${lesson.updatedBy || 'el equipo'}` : `De los chats del ${lesson.learnedFrom}` }}
      </span>
    </div>
    <textarea v-if="editing" v-model="draft" rows="3" maxlength="320" aria-label="Texto de la lección"></textarea>
    <p v-else class="text">{{ lesson.text }}</p>
    <p v-if="lesson.example" class="example">Cliente: “{{ lesson.example }}”</p>
    <p v-if="lesson.status === 'pendiente' && lesson.reason" class="reason">
      <i class="fa-solid fa-circle-info" aria-hidden="true"></i> {{ lesson.reason }}
    </p>
    <footer class="actions">
      <template v-if="editing">
        <button type="button" class="small primary-small" @click="emit('save', lesson)">Guardar</button>
        <button type="button" class="small" @click="emit('cancel')">Cancelar</button>
      </template>
      <template v-else>
        <button v-if="lesson.status !== 'activa'" type="button" class="small primary-small" @click="emit('status', lesson, 'activa')">
          <i class="fa-solid fa-check" aria-hidden="true"></i> {{ lesson.status === 'pendiente' ? 'Aprobar' : 'Activar' }}
        </button>
        <button v-if="lesson.status !== 'descartada'" type="button" class="small" @click="emit('status', lesson, 'descartada')">
          <i class="fa-solid fa-ban" aria-hidden="true"></i> Descartar
        </button>
        <button type="button" class="small" @click="emit('edit', lesson)"><i class="fa-solid fa-pen" aria-hidden="true"></i> Editar</button>
        <button type="button" class="icon danger" aria-label="Eliminar lección" title="Eliminar" @click="emit('remove', lesson)">
          <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
        </button>
      </template>
    </footer>
  </article>
</template>

<style scoped lang="scss">
.lesson {
  @include admin-card($space-4);
  @include stack($space-2);
  min-width: 0;

  textarea {
    width: 100%;
  }
}

.lesson-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.kind {
  @include admin-badge($cyan-deep, $surface-sunken);

  &.evitar {
    background: $danger-100;
    color: $danger-500;
  }

  &.respuesta {
    background: $ok-wash;
    color: $ok;
  }
}

.meta {
  @include mono-data($text-muted, $admin-text-xs);
}

.text {
  color: $text-strong;
  font-size: $admin-text-md;
  line-height: $leading-body;
}

.example,
.reason {
  color: $text-muted;
  font-size: $admin-text-sm;
}

.example {
  font-style: italic;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
  padding-top: $space-2;
}

.small {
  @include button-secondary;
}

.primary-small {
  border-color: $ok;
  color: $ok;
}

.icon {
  @include button-ghost($text-muted);
  width: 44px;
  height: 44px;
  flex: none;
  padding: 0;
  margin-left: auto;

  &.danger:hover:not(:disabled) {
    background: $danger-100;
    color: $danger-500;
  }
}
</style>
