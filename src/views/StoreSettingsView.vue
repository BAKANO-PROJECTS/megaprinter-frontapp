<script setup lang="ts">
import { computed, onMounted } from 'vue'
import StatePanel from '@/components/ui/StatePanel.vue'
import BranchEditorCard from '@/components/admin/settings/BranchEditorCard.vue'
import StoreSettingsSkeleton from '@/components/admin/settings/StoreSettingsSkeleton.vue'
import WhatsappPreview from '@/components/admin/settings/WhatsappPreview.vue'
import { branchesPreview } from '@/components/admin/settings/whatsappPreview'
import { formatDate } from '@/components/admin/orderHelpers'
import { useAdminEntrance } from '@/composables/useAdminEntrance'
import { useStoreSettings } from '@/composables/admin/useStoreSettings'

/**
 * Sucursales: dirección, link de Maps y horarios. El bot de WhatsApp y el
 * footer de la web leen estos datos, así que un cambio aquí se ve en ambos.
 */

useAdminEntrance()
const { loading, loadError, saving, notice, city, branches, updatedBy, updatedAt, activeBranches, load, addBranch, removeBranch, save } =
  useStoreSettings()

const preview = computed(() => branchesPreview(activeBranches.value, city.value))

onMounted(load)
</script>

<template>
  <div class="store-page">
    <header class="page-header" data-admin-reveal>
      <div>
        <p class="eyebrow"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> Sistema</p>
        <h1>Sucursales</h1>
        <p>Direcciones, link de Google Maps y horarios. El bot de WhatsApp y la web muestran lo que guardes aquí.</p>
        <small v-if="updatedAt" class="updated">Última actualización por {{ updatedBy || 'equipo' }} el {{ formatDate(updatedAt) }}</small>
      </div>
      <button type="button" class="primary" :disabled="saving || loading || !!loadError" @click="save">
        <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'" aria-hidden="true"></i>
        {{ saving ? 'Guardando…' : 'Guardar' }}
      </button>
    </header>

    <Transition name="fade">
      <p v-if="notice" class="notice ok" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>{{ notice }}
      </p>
    </Transition>

    <StoreSettingsSkeleton v-if="loading" />

    <StatePanel v-else-if="loadError" kind="error" title="No pudimos cargar las sucursales" :message="loadError" @retry="load" />

    <template v-else>
      <section class="city-card" data-admin-reveal>
        <label class="field">
          <span>Ciudad</span>
          <input v-model="city" maxlength="80" placeholder="Guayaquil, Ecuador" />
        </label>
      </section>

      <section class="workspace" data-admin-reveal>
        <div class="branches">
          <header class="section-head">
            <h2>Sucursales</h2>
            <span class="count">{{ activeBranches.length }} de {{ branches.length }} activas</span>
          </header>

          <StatePanel
            v-if="!branches.length"
            title="Todavía no hay sucursales"
            message="Agrega la primera."
            icon="fa-solid fa-location-dot"
          >
            <button type="button" class="add add--center" @click="addBranch">
              <i class="fa-solid fa-plus" aria-hidden="true"></i> Agregar sucursal
            </button>
          </StatePanel>

          <BranchEditorCard v-for="(branch, index) in branches" :key="index" :branch="branch" @remove="removeBranch(index)" />

          <button v-if="branches.length" type="button" class="add" @click="addBranch">
            <i class="fa-solid fa-plus" aria-hidden="true"></i> Agregar sucursal
          </button>
        </div>

        <WhatsappPreview
          :messages="preview"
          empty-text="Activa al menos una sucursal para ver el mensaje."
          hint="Los cambios se aplican al guardar. Las sucursales ocultas no aparecen en la web ni en el bot."
        />
      </section>

      <div class="save-bar">
        <button type="button" class="primary" :disabled="saving" @click="save">
          <i :class="saving ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'" aria-hidden="true"></i>
          {{ saving ? 'Guardando…' : 'Guardar cambios' }}
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.store-page {
  @include admin-page;
}

.page-header {
  @include admin-header;
  margin-bottom: 0;
}

.eyebrow {
  @include admin-eyebrow;
}

.updated {
  display: block;
  margin-top: $space-2;
  @include mono-data($text-muted, $admin-text-xs);
}

.notice {
  @include admin-notice;
}

.primary {
  @include button-primary;
  align-self: flex-start;
  flex: none;
  box-shadow: none;
}

.add {
  @include button-secondary;
  align-self: flex-start;
}

.add--center {
  align-self: center;
}

.city-card {
  @include admin-card($space-5);
}

.field {
  @include admin-field;
  min-width: 0;
}

.workspace {
  @include stack($space-6);
}

.branches {
  @include stack($space-3);
  min-width: 0;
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

.save-bar {
  display: flex;
  justify-content: flex-end;
}

@include from($bp-lg) {
  .workspace {
    flex-direction: row;
    align-items: flex-start;
  }

  .branches {
    flex: 1;
  }
}
</style>
