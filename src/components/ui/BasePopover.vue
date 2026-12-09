<script setup lang="ts">
// Panel flotante para selects y calendarios.
// Móvil: hoja inferior con fondo oscurecido. Escritorio: panel anclado al campo
// que se voltea hacia arriba si no hay espacio abajo.
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { useMediaQuery } from '@/composables/useMediaQuery'
import { useScrollLock } from '@/composables/useScrollLock'

const props = withDefaults(
  defineProps<{ open: boolean; anchor: HTMLElement | null; title?: string; minWidth?: number }>(),
  { title: '', minWidth: 0 },
)
const emit = defineEmits<{ close: [] }>()

const esMovil = useMediaQuery('(max-width: 799px)')
const panel = ref<HTMLElement | null>(null)
const pos = ref({ top: 0, left: 0, width: 0, arriba: false })

useScrollLock(computed(() => props.open && esMovil.value))

function ubicar() {
  if (!props.anchor || esMovil.value) return
  const r = props.anchor.getBoundingClientRect()
  const alto = panel.value?.offsetHeight ?? 320
  const width = Math.max(r.width, props.minWidth)
  const arriba = window.innerHeight - r.bottom < alto + 16 && r.top > alto + 16
  const left = Math.min(r.left, window.innerWidth - width - 12)
  pos.value = { top: arriba ? r.top - alto - 6 : r.bottom + 6, left: Math.max(12, left), width, arriba }
}

function alTocarFuera(e: PointerEvent) {
  const t = e.target as Node
  if (panel.value?.contains(t) || props.anchor?.contains(t)) return
  emit('close')
}

function alTeclear(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  e.stopPropagation()
  emit('close')
}

function escuchar(si: boolean) {
  const accion = si ? 'addEventListener' : 'removeEventListener'
  document[accion]('pointerdown', alTocarFuera as EventListener, true)
  document[accion]('keydown', alTeclear as EventListener, true)
  window[accion]('resize', ubicar)
  window[accion]('scroll', ubicar, true)
}

watch(
  () => props.open,
  async (abierto) => {
    escuchar(abierto)
    if (!abierto) return
    await nextTick()
    ubicar()
  },
)

onUnmounted(() => escuchar(false))

const estilo = computed(() =>
  esMovil.value ? {} : { top: `${pos.value.top}px`, left: `${pos.value.left}px`, width: `${pos.value.width}px` },
)
</script>

<template>
  <Teleport to="body">
    <Transition :name="esMovil ? 'sheet' : 'pop'">
      <div v-if="open" class="popover" :class="{ 'popover--sheet': esMovil }">
        <div v-if="esMovil" class="popover__backdrop" @click="emit('close')"></div>
        <div ref="panel" class="popover__panel" :class="{ 'popover__panel--arriba': pos.arriba }" :style="estilo">
          <header v-if="esMovil" class="popover__head">
            <span class="popover__grip" aria-hidden="true"></span>
            <p class="popover__title">{{ title }}</p>
            <button class="popover__close" type="button" aria-label="Cerrar" @click="emit('close')">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </header>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.popover {
  position: fixed;
  inset: 0;
  z-index: $z-modal + 20;
  pointer-events: none;

  &--sheet {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    pointer-events: auto;
  }

  &__backdrop {
    position: absolute;
    inset: 0;
    background: rgba(12, 12, 14, 0.5);
    backdrop-filter: blur(2px);
  }

  &__panel {
    position: fixed;
    overflow: hidden;
    border: 1px solid $border-subtle;
    border-radius: $radius-md;
    background: $surface-card;
    box-shadow: $shadow-lg;
    pointer-events: auto;
    transform-origin: top center;

    &--arriba {
      transform-origin: bottom center;
    }

    .popover--sheet & {
      position: relative;
      display: flex;
      flex-direction: column;
      max-height: 85dvh;
      padding-bottom: env(safe-area-inset-bottom);
      border-bottom: none;
      border-radius: $radius-xl $radius-xl 0 0;
    }
  }

  &__head {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $space-2;
    padding: $space-6 $space-4 $space-2 $space-5;
    border-bottom: 1px solid $border-subtle;
  }

  &__grip {
    position: absolute;
    top: $space-2;
    left: 50%;
    width: 2.5rem;
    height: 4px;
    margin-left: -1.25rem;
    border-radius: $radius-pill;
    background: $border-strong;
  }

  &__title {
    color: $text-strong;
    font-family: $font-display;
    font-size: $text-subheading;
    font-weight: $weight-semibold;
  }

  &__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    border-radius: $radius-pill;
    background: transparent;
    color: $text-body;
    font-size: 1.1rem;
    cursor: pointer;

    &:active {
      background: $surface-sunken;
    }
  }
}

.pop-enter-active,
.pop-leave-active {
  transition: opacity $duration-fast ease;

  .popover__panel {
    transition: transform $duration-base $ease-out;
  }
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;

  .popover__panel {
    transform: translateY(-6px) scale(0.98);
  }
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.3s ease;

  .popover__panel {
    transition: transform $duration-slow $ease-out;
  }
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;

  .popover__panel {
    transform: translateY(100%);
  }
}

@include reduced-motion {
  .popover__panel {
    transition: none !important;
  }
}
</style>
