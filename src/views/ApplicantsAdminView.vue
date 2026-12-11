<script setup lang="ts">
import { computed, onMounted } from 'vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import MemberListSkeleton from '@/components/admin/users/MemberListSkeleton.vue'
import ApplicantRow from '@/components/admin/applicants/ApplicantRow.vue'
import ApplicantDetailModal from '@/components/admin/applicants/ApplicantDetailModal.vue'
import { STATUS_META, STATUS_ORDER } from '@/components/admin/applicants/applicantHelpers'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useApplicantsAdmin } from '@/composables/careers/useApplicantsAdmin'

// Postulantes que llegan desde /trabaja-con-nosotros.
useAdminEntrance()
const { items, counts, status, search, loading, loaded, loadError, selected, savingStatus, openingCv, load, open, setStatus, openCv } =
  useApplicantsAdmin()

const total = computed(() => STATUS_ORDER.reduce((sum, key) => sum + (counts.value[key] || 0), 0))
const filtered = computed(() => Boolean(status.value || search.value.trim()))
const clear = () => {
  status.value = ''
  search.value = ''
}

onMounted(load)
</script>

<template>
  <div class="applicants-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-id-card" aria-hidden="true"></i> Talento</p>
        <h1>Postulantes</h1>
        <p>
          Llegan desde
          <a href="/trabaja-con-nosotros" target="_blank" rel="noopener">megaprinter.ec/trabaja-con-nosotros</a>. Ábrelos para
          leer su experiencia, ver el CV y contactarlos.
        </p>
      </div>
    </header>

    <div class="toolbar" data-admin-reveal>
      <label class="search">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input v-model="search" type="search" placeholder="Buscar por nombre o celular" aria-label="Buscar postulante" />
      </label>
      <div class="filters" role="group" aria-label="Filtrar por estado">
        <button type="button" class="pill" :class="{ active: !status }" @click="status = ''">
          Todos <strong>{{ total }}</strong>
        </button>
        <button v-for="key in STATUS_ORDER" :key="key" type="button" class="pill" :class="{ active: status === key }" @click="status = key">
          {{ STATUS_META[key].label }} <strong>{{ counts[key] || 0 }}</strong>
        </button>
      </div>
    </div>

    <section class="list-card" data-admin-reveal>
      <MemberListSkeleton v-if="loading && !loaded" actions="buttons" label="Cargando postulantes" />

      <div v-else-if="loadError" class="state">
        <StatePanel kind="error" title="No pudimos cargar los postulantes" :message="loadError" @retry="load" />
      </div>

      <ul v-else-if="items.length" class="list" :aria-busy="loading">
        <ApplicantRow v-for="app in items" :key="app.id" :app="app" @open="open(app)" />
      </ul>

      <div v-else class="state">
        <StatePanel
          v-if="filtered"
          title="Sin resultados"
          message="Ningún postulante coincide con ese filtro."
          action-label="Limpiar filtros"
          @retry="clear"
        />
        <StatePanel v-else title="Aún no hay postulantes" message="Cuando alguien se postule desde la web aparecerá aquí." icon="fa-solid fa-id-card" />
      </div>
    </section>

    <ApplicantDetailModal
      :app="selected"
      :saving-status="savingStatus"
      :opening-cv="openingCv"
      @close="selected = null"
      @status="(next) => selected && setStatus(selected, next)"
      @cv="selected && openCv(selected)"
    />
  </div>
</template>

<style scoped lang="scss">
.applicants-page {
  @include admin-page;
}

.page-header {
  @include admin-header;
  margin-bottom: 0;

  a {
    color: $cyan-deep;
  }
}

.eyebrow {
  @include admin-eyebrow;
}

.toolbar {
  @include stack($space-3);
}

.search {
  @include admin-search;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.pill {
  @include admin-pill;

  &.active {
    border-color: $cyan;
    background: $cyan-wash;
    color: $cyan-dark;
  }
}

.list-card {
  @include admin-card(0);
  overflow: hidden;
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
  transition: opacity $duration-base $ease-out;

  &[aria-busy='true'] {
    opacity: 0.6;
  }
}

.state {
  padding: $space-5;
}
</style>
