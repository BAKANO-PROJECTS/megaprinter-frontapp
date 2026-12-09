<script setup lang="ts">
import { toRef } from 'vue'
import AppModal from '@/components/ui/AppModal.vue'
import type { CatalogItem, Category } from '@/services/catalog'
import { useCategoryManager } from '@/composables/catalog/useCategoryManager'

const props = defineProps<{ open: boolean; categories: Category[]; items: CatalogItem[] }>()
const emit = defineEmits<{ close: []; changed: [] }>()

const { newName, creating, renamingId, renameValue, busyId, rows, create, startRename, cancelRename, saveRename, remove, setRenameInput } =
  useCategoryManager(toRef(props, 'categories'), toRef(props, 'items'), () => emit('changed'))
</script>

<template>
  <AppModal :open="open" title="Categorías del catálogo" eyebrow="Organización" size="md" @close="emit('close')">
    <form class="create" @submit.prevent="create">
      <label class="create-field">
        <span class="visually-hidden">Nombre de la nueva categoría</span>
        <i class="fa-solid fa-folder-plus" aria-hidden="true"></i>
        <input v-model="newName" placeholder="Nueva categoría, ej. Accesorios" :disabled="creating" required />
      </label>
      <button type="submit" :disabled="creating || !newName.trim()">
        <i :class="creating ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-plus'" aria-hidden="true"></i> Crear
      </button>
    </form>

    <ul v-if="rows.length" class="list">
      <li v-for="category in rows" :key="category._id" class="row">
        <span class="row-icon"><i :class="category.icon" aria-hidden="true"></i></span>

        <form v-if="renamingId === category._id" class="rename" @submit.prevent="saveRename(category)">
          <input
            :ref="setRenameInput"
            v-model="renameValue"
            aria-label="Nuevo nombre"
            :disabled="busyId === category._id"
            @keydown.esc.prevent="cancelRename"
          />
          <button type="submit" class="icon-button save" aria-label="Guardar nombre" :disabled="busyId === category._id">
            <i :class="busyId === category._id ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-check'" aria-hidden="true"></i>
          </button>
          <button type="button" class="icon-button" aria-label="Cancelar" @click="cancelRename">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </form>

        <template v-else>
          <span class="row-copy">
            <strong>{{ category.name }}</strong>
            <small>{{ category.count }} {{ category.count === 1 ? 'publicación' : 'publicaciones' }} · /{{ category.slug }}</small>
          </span>
          <span class="row-actions">
            <button type="button" class="icon-button" aria-label="Renombrar categoría" title="Renombrar" @click="startRename(category)">
              <i class="fa-solid fa-pen" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              class="icon-button delete"
              :class="{ blocked: category.count > 0 }"
              aria-label="Eliminar categoría"
              :title="category.count > 0 ? 'Tiene publicaciones asociadas' : 'Eliminar'"
              :disabled="busyId === category._id"
              @click="remove(category)"
            >
              <i :class="busyId === category._id ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-trash-can'" aria-hidden="true"></i>
            </button>
          </span>
        </template>
      </li>
    </ul>

    <p v-else class="empty">Crea tu primera categoría para organizar el catálogo.</p>

    <p class="tip">
      <i class="fa-solid fa-lightbulb" aria-hidden="true"></i>
      Las categorías aparecen como filtros en la tienda. Solo se pueden borrar cuando no tienen publicaciones.
    </p>

    <template #footer>
      <button type="button" class="close" @click="emit('close')">Listo</button>
    </template>
  </AppModal>
</template>

<style scoped lang="scss" src="./catalog/CategoryManager.scss"></style>
