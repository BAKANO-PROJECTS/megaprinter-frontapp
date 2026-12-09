<script setup lang="ts">
import { ref } from 'vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import LearningLiveReviews from '@/components/admin/learning/LearningLiveReviews.vue'
import LearningSkeleton from '@/components/admin/learning/LearningSkeleton.vue'
import LearningTrend from '@/components/admin/learning/LearningTrend.vue'
import LessonsSection from '@/components/admin/learning/LessonsSection.vue'
import PersonaEditor from '@/components/admin/learning/PersonaEditor.vue'
import PhotoTraining from '@/components/admin/learning/PhotoTraining.vue'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useLearning } from '@/composables/bot/useLearning'

/**
 * Aprendizaje de Mila: cuando un chat sale mal la IA lo revisa al momento, y
 * cada mañana revisa el día completo. Las lecciones que solo enseñan a entender
 * se activan solas; las que afirman algo del negocio esperan aprobación aquí.
 * También se entrena la vista (fotos) y se edita la personalidad.
 */

useAdminEntrance()

const section = ref<'lecciones' | 'vista' | 'personalidad'>('lecciones')
const SECTIONS = [
  { value: 'lecciones', label: 'Lecciones', icon: 'fa-solid fa-book-open' },
  { value: 'vista', label: 'Vista (fotos)', icon: 'fa-solid fa-eye' },
  { value: 'personalidad', label: 'Personalidad', icon: 'fa-solid fa-face-smile' },
] as const

const {
  loading,
  loadError,
  running,
  notice,
  runs,
  reviews,
  maxActive,
  tab,
  editing,
  draft,
  newKind,
  newText,
  adding,
  visible,
  countOf,
  flash,
  load,
  runNow,
  setStatus,
  startEdit,
  saveEdit,
  remove,
  add,
} = useLearning()
</script>

<template>
  <div class="learning-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-brain" aria-hidden="true"></i> Sistema</p>
        <h1>Aprendizaje de Mila</h1>
        <p>
          Cuando un chat sale mal, Mila lo revisa al momento y aprende. Cada mañana revisa el día completo. Lo que afirma algo
          del negocio espera tu aprobación aquí.
        </p>
      </div>
      <button v-if="section === 'lecciones'" type="button" class="primary" :disabled="running || loading" @click="runNow">
        <i :class="running ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-rotate'" aria-hidden="true"></i>
        {{ running ? 'Revisando chats…' : 'Revisar ayer ahora' }}
      </button>
    </header>

    <Transition name="fade">
      <p v-if="notice" class="notice ok" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>{{ notice }}
      </p>
    </Transition>

    <nav class="sections" aria-label="Secciones de aprendizaje" data-admin-reveal>
      <button
        v-for="item in SECTIONS"
        :key="item.value"
        type="button"
        class="section-btn"
        :class="{ on: section === item.value }"
        :aria-current="section === item.value ? 'page' : undefined"
        @click="section = item.value"
      >
        <i :class="item.icon" aria-hidden="true"></i> {{ item.label }}
      </button>
    </nav>

    <PhotoTraining v-if="section === 'vista'" @notice="flash" />
    <PersonaEditor v-else-if="section === 'personalidad'" @notice="flash" />

    <LearningSkeleton v-else-if="loading" />
    <StatePanel v-else-if="loadError" kind="error" title="No pudimos cargar el aprendizaje" :message="loadError" @retry="load" />

    <template v-else>
      <LearningLiveReviews :reviews="reviews" data-admin-reveal />
      <LearningTrend :runs="runs" data-admin-reveal />
      <LessonsSection
        v-model:tab="tab"
        v-model:draft="draft"
        v-model:new-kind="newKind"
        v-model:new-text="newText"
        :lessons="visible"
        :editing="editing"
        :adding="adding"
        :max-active="maxActive"
        :count-of="countOf"
        data-admin-reveal
        @status="setStatus"
        @edit="startEdit"
        @save="saveEdit"
        @cancel="editing = ''"
        @remove="remove"
        @add="add"
      />
    </template>
  </div>
</template>

<style scoped lang="scss">
.learning-page {
  @include admin-page;
}

.page-header {
  @include admin-header;
  margin-bottom: 0;
}

.eyebrow {
  @include admin-eyebrow;
}

.notice {
  @include admin-notice;
}

.sections {
  display: flex;
  gap: $space-2;
  overflow-x: auto;
  padding-bottom: $space-1;
  scrollbar-width: none;
}

.section-btn {
  @include button-secondary;
  flex: none;
  white-space: nowrap;

  &.on {
    border-color: $cyan-deep;
    background: $cyan-deep;
    color: #fff;
  }
}

.primary {
  @include button-primary;
  align-self: flex-start;
  flex: none;
  box-shadow: none;
}
</style>
