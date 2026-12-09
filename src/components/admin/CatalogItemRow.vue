<script setup lang="ts">
import { computed } from 'vue'
import type { CatalogItem } from '@/services/catalog'
import { categoryIcon, discountPercent } from '@/config/categories'

const props = defineProps<{ item: CatalogItem; busy: boolean }>()
const emit = defineEmits<{
  edit: [item: CatalogItem]
  toggle: [item: CatalogItem]
  duplicate: [item: CatalogItem]
  remove: [item: CatalogItem]
}>()

const discount = computed(() => discountPercent(props.item.price, props.item.originalPrice))
const icon = computed(() => categoryIcon(props.item.category.slug))
</script>

<template>
  <article class="item-row" :class="{ draft: !item.active }">
    <div class="thumb">
      <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" loading="lazy" />
      <i v-else :class="icon" aria-hidden="true"></i>
    </div>

    <div class="copy">
      <div class="badges">
        <span class="badge category"><i :class="icon" aria-hidden="true"></i>{{ item.category.name }}</span>
        <span class="badge kind">{{ item.kind === 'product' ? 'Producto' : 'Servicio' }}</span>
        <span class="badge status" :class="item.active ? 'paid' : 'pending'">
          {{ item.active ? 'Publicado' : 'Borrador' }}
        </span>
      </div>
      <h3>{{ item.name }}</h3>
      <p>{{ item.description }}</p>
    </div>

    <div class="pricing">
      <strong>${{ item.price.toFixed(2) }}</strong>
      <small v-if="item.originalPrice">
        <s>${{ item.originalPrice.toFixed(2) }}</s>
        <em v-if="discount">-{{ discount }}%</em>
      </small>
    </div>

    <div class="actions">
      <button type="button" class="primary" :disabled="busy" @click="emit('edit', item)">
        <i class="fa-solid fa-pen" aria-hidden="true"></i> <span>Editar</span>
      </button>
      <button
        type="button"
        :disabled="busy"
        :title="item.active ? 'Ocultar del sitio' : 'Publicar en el sitio'"
        @click="emit('toggle', item)"
      >
        <i :class="item.active ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'" aria-hidden="true"></i>
        <span>{{ item.active ? 'Despublicar' : 'Publicar' }}</span>
      </button>
      <button type="button" :disabled="busy" title="Duplicar publicación" @click="emit('duplicate', item)">
        <i class="fa-regular fa-copy" aria-hidden="true"></i>
        <span>Duplicar</span>
      </button>
      <button
        type="button"
        class="delete"
        :disabled="busy"
        aria-label="Eliminar publicación"
        title="Eliminar publicación"
        @click="emit('remove', item)"
      >
        <i :class="busy ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-trash-can'" aria-hidden="true"></i>
      </button>
    </div>
  </article>
</template>

<style scoped lang="scss" src="./catalog/CatalogItemRow.scss"></style>
