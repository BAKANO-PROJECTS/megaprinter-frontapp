<script setup lang="ts">
import StatePanel from '@/components/ui/StatePanel.vue'
import LessonCard from './LessonCard.vue'
import NewLessonForm from './NewLessonForm.vue'
import type { Lesson, LessonKind, LessonStatus } from '@/services/learning'

// Lecciones de Mila por estado (por aprobar, activas, descartadas) y el formulario para agregar una.
defineProps<{
  lessons: Lesson[]
  editing: string
  adding: boolean
  maxActive: number
  countOf: (status: LessonStatus) => number
}>()
const tab = defineModel<LessonStatus>('tab', { required: true })
const draft = defineModel<string>('draft', { required: true })
const newKind = defineModel<LessonKind>('newKind', { required: true })
const newText = defineModel<string>('newText', { required: true })
const emit = defineEmits<{
  status: [lesson: Lesson, status: LessonStatus]
  edit: [lesson: Lesson]
  save: [lesson: Lesson]
  cancel: []
  remove: [lesson: Lesson]
  add: []
}>()

const TABS: Array<{ value: LessonStatus; label: string }> = [
  { value: 'pendiente', label: 'Por aprobar' },
  { value: 'activa', label: 'Activas' },
  { value: 'descartada', label: 'Descartadas' },
]
const EMPTY: Record<LessonStatus, string> = {
  pendiente: 'No hay lecciones esperando tu aprobación.',
  activa: 'Mila todavía no tiene lecciones activas. Agrega una abajo.',
  descartada: 'No has descartado ninguna lección.',
}
</script>

<template>
  <section class="lessons">
    <header class="section-head">
      <h2>Lecciones</h2>
      <span class="count">{{ countOf('activa') }} activas · Mila usa las {{ maxActive }} más recientes</span>
    </header>

    <div class="tabs" role="tablist">
      <button
        v-for="item in TABS"
        :key="item.value"
        type="button"
        role="tab"
        class="tab"
        :class="{ on: tab === item.value }"
        :aria-selected="tab === item.value"
        @click="tab = item.value"
      >
        {{ item.label }} <span class="tab-count">{{ countOf(item.value) }}</span>
      </button>
    </div>

    <StatePanel v-if="!lessons.length" title="Nada por aquí" :message="EMPTY[tab]" icon="fa-solid fa-book-open" />

    <LessonCard
      v-for="lesson in lessons"
      :key="lesson._id"
      v-model:draft="draft"
      :lesson="lesson"
      :editing="editing === lesson._id"
      @status="(item, status) => emit('status', item, status)"
      @edit="emit('edit', $event)"
      @save="emit('save', $event)"
      @cancel="emit('cancel')"
      @remove="emit('remove', $event)"
    />

    <NewLessonForm v-model:kind="newKind" v-model:text="newText" :adding="adding" @submit="emit('add')" />
  </section>
</template>

<style scoped lang="scss">
.lessons {
  @include stack($space-4);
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

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.tab {
  @include button-secondary;

  &.on {
    border-color: $cyan-deep;
    color: $cyan-deep;
  }
}

.tab-count {
  @include mono-data(inherit, $admin-text-xs);
  margin-left: $space-1;
}
</style>
