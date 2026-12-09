<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import { useAuthStore } from '@/stores/auth'
import { useDialogStore } from '@/stores/dialog'
import { ADMIN_SECTIONS } from '@/components/admin/layout/adminNav'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const router = useRouter()
const auth = useAuthStore()
const dialog = useDialogStore()

const sections = computed(() =>
  ADMIN_SECTIONS.map((section) => ({ ...section, links: section.links.filter((link) => auth.isAdmin || link.tecnico) })).filter(
    (section) => section.links.length,
  ),
)

const home = computed(() => (auth.isTecnico ? '/admin/tickets' : '/admin'))

const initials = computed(() =>
  (auth.user?.name ?? 'MP')
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase(),
)

const logout = async () => {
  const confirmed = await dialog.confirm({
    title: '¿Cerrar sesión?',
    message: 'Tendrás que volver a ingresar tus datos de acceso y contraseña para entrar al panel.',
    confirmLabel: 'Cerrar sesión',
    icon: 'fa-solid fa-arrow-right-from-bracket',
  })
  if (!confirmed) return
  auth.logout()
  router.push({ name: 'Login' })
}
</script>

<template>
  <aside class="sidebar" :class="{ open }" aria-label="Navegación del panel">
    <router-link :to="home" class="brand" @click="emit('close')">
      <BrandMark tone="light" size="sm" />
      <small>{{ auth.isTecnico ? 'Panel técnico' : 'Panel interno' }}</small>
    </router-link>

    <nav class="sections">
      <div v-for="section in sections" :key="section.label" class="section">
        <p class="section-label">{{ section.label }}</p>
        <router-link
          v-for="link in section.links"
          :key="link.to"
          :to="link.to"
          class="nav-link"
          :class="{ active: $route.name === link.name }"
          @click="emit('close')"
        >
          <span class="nav-icon"><i :class="link.icon" aria-hidden="true"></i></span>
          <span class="nav-copy">
            <strong>{{ link.label }}</strong>
            <small>{{ link.hint }}</small>
          </span>
        </router-link>
      </div>
    </nav>

    <router-link to="/" class="site-link" target="_blank">
      <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Ver sitio público
    </router-link>

    <footer class="user">
      <span class="avatar" aria-hidden="true">{{ initials }}</span>
      <span class="user-copy">
        <strong>{{ auth.user?.name ?? 'Equipo Megaprinter' }}</strong>
        <small>{{ auth.contact }}</small>
      </span>
      <button type="button" aria-label="Cerrar sesión" title="Cerrar sesión" @click="logout">
        <i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
      </button>
    </footer>
  </aside>
</template>

<style scoped lang="scss" src="./layout/AdminSidebar.scss"></style>
