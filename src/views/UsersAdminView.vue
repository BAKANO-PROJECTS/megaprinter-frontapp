<script setup lang="ts">
import { onMounted } from 'vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import MemberCardHead from '@/components/admin/users/MemberCardHead.vue'
import MemberListSkeleton from '@/components/admin/users/MemberListSkeleton.vue'
import TeamCountPill from '@/components/admin/users/TeamCountPill.vue'
import UserCreateForm from '@/components/admin/users/UserCreateForm.vue'
import UserRow from '@/components/admin/users/UserRow.vue'
import { useAuthStore } from '@/stores/auth'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useUsersAdmin } from '@/composables/admin/useUsersAdmin'

useAdminEntrance()
const auth = useAuthStore()
const { users, sortedUsers, loading, loaded, loadError, saving, deletingId, notice, form, load, create, remove } = useUsersAdmin()

onMounted(load)
</script>

<template>
  <div class="users-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-users-gear" aria-hidden="true"></i> Equipo interno</p>
        <h1>Usuarios</h1>
        <p>Crea accesos para quienes administran catálogo, pedidos y clientes.</p>
      </div>
      <TeamCountPill
        icon="fa-solid fa-user-shield"
        :count="users.length"
        :label="users.length === 1 ? 'acceso activo' : 'accesos activos'"
        :loading="loading && !loaded"
      />
    </header>

    <Transition name="fade">
      <p v-if="notice" class="notice ok" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>{{ notice }}
      </p>
    </Transition>

    <section class="workspace" data-admin-reveal>
      <UserCreateForm :form="form" :saving="saving" @submit="create" />

      <section class="member-card">
        <MemberCardHead icon="fa-solid fa-address-book" eyebrow="Directorio" title="Accesos internos" />

        <MemberListSkeleton v-if="loading && !loaded" label="Preparando la lista de accesos" />

        <div v-else-if="loadError" class="state">
          <StatePanel kind="error" title="No pudimos cargar los accesos" :message="loadError" @retry="load" />
        </div>

        <ul v-else-if="users.length" class="members">
          <UserRow
            v-for="user in sortedUsers"
            :key="user.id"
            :user="user"
            :is-self="user.id === auth.user?.id"
            :deleting="deletingId === user.id"
            @remove="remove(user)"
          />
        </ul>

        <div v-else class="state">
          <StatePanel title="No hay usuarios registrados" message="Crea el primer acceso con el formulario." icon="fa-solid fa-users" />
        </div>
      </section>
    </section>
  </div>
</template>

<style scoped lang="scss">
.users-page {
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
