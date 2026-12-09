<script setup lang="ts">
import { onMounted } from 'vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import MemberCardHead from '@/components/admin/users/MemberCardHead.vue'
import MemberListSkeleton from '@/components/admin/users/MemberListSkeleton.vue'
import TeamCountPill from '@/components/admin/users/TeamCountPill.vue'
import TechnicianCreateForm from '@/components/admin/technicians/TechnicianCreateForm.vue'
import TechnicianEditModal from '@/components/admin/technicians/TechnicianEditModal.vue'
import TechnicianRow from '@/components/admin/technicians/TechnicianRow.vue'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useTechniciansAdmin } from '@/composables/admin/useTechniciansAdmin'

/**
 * Técnicos del servicio técnico. Entran al panel con su WhatsApp, cédula o
 * correo (cualquiera de los que tengan) y solo ven el tablero de tickets.
 */

useAdminEntrance()
const {
  technicians,
  loading,
  loaded,
  loadError,
  saving,
  togglingId,
  notice,
  form,
  editing,
  editForm,
  newPassword,
  activeCount,
  load,
  create,
  toggleActive,
  openEdit,
  saveEdit,
  savePassword,
} = useTechniciansAdmin()

onMounted(load)
</script>

<template>
  <div class="techs-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-user-gear" aria-hidden="true"></i> Servicio técnico</p>
        <h1>Técnicos</h1>
        <p>Entran con su WhatsApp, cédula o correo y solo ven los tickets: los toman, los mueven y dejan notas.</p>
      </div>
      <TeamCountPill
        icon="fa-solid fa-screwdriver-wrench"
        :count="activeCount"
        :label="activeCount === 1 ? 'técnico activo' : 'técnicos activos'"
        :loading="loading && !loaded"
      />
    </header>

    <Transition name="fade">
      <p v-if="notice" class="notice ok" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>{{ notice }}
      </p>
    </Transition>

    <section class="workspace" data-admin-reveal>
      <TechnicianCreateForm :form="form" :saving="saving" @submit="create" />

      <section class="member-card">
        <MemberCardHead icon="fa-solid fa-address-book" eyebrow="Equipo" title="Técnicos con acceso" />

        <MemberListSkeleton v-if="loading && !loaded" actions="buttons" label="Preparando la lista de técnicos" />

        <div v-else-if="loadError" class="state">
          <StatePanel kind="error" title="No pudimos cargar los técnicos" :message="loadError" @retry="load" />
        </div>

        <ul v-else-if="technicians.length" class="members">
          <TechnicianRow
            v-for="tech in technicians"
            :key="tech.id"
            :tech="tech"
            :saving="saving"
            :toggling="togglingId === tech.id"
            @edit="openEdit(tech)"
            @toggle="toggleActive(tech)"
          />
        </ul>

        <div v-else class="state">
          <StatePanel title="Aún no hay técnicos" message="Crea el primero con el formulario." icon="fa-solid fa-user-gear" />
        </div>
      </section>
    </section>

    <TechnicianEditModal
      v-model:password="newPassword"
      :tech="editing"
      :form="editForm"
      :saving="saving"
      @close="editing = null"
      @save="saveEdit"
      @save-password="savePassword"
    />
  </div>
</template>

<style scoped lang="scss">
.techs-page {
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

.workspace {
  @include stack($space-5);
}

.member-card {
  @include admin-card(0);
  overflow: hidden;
}

.members {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.state {
  padding: $space-5;
}

@include from($bp-lg) {
  .workspace {
    flex-direction: row;
    align-items: flex-start;
  }

  .member-card {
    flex: 1;
    min-width: 0;
  }
}
</style>
