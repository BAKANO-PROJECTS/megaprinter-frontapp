<script setup lang="ts">
// Bloque de carga con brillo. Se arma con la forma exacta del contenido real
// (mismo alto, ancho y radio) para que nada salte cuando llegan los datos.
//   <BaseSkeleton height="180px" />
//   <BaseSkeleton variant="text" :lines="3" />
//   <BaseSkeleton variant="circle" width="48px" />
withDefaults(
  defineProps<{
    variant?: 'text' | 'rect' | 'circle'
    width?: string
    height?: string
    radius?: string
    lines?: number
    tone?: 'light' | 'dark'
  }>(),
  { variant: 'rect', width: '100%', height: undefined, radius: undefined, lines: 1, tone: 'light' },
)
</script>

<template>
  <span v-if="variant === 'text'" class="skeleton-text" aria-hidden="true">
    <span
      v-for="n in lines"
      :key="n"
      class="skeleton"
      :class="`skeleton--${tone}`"
      :style="{ width: n === lines && lines > 1 ? '62%' : width, height: height ?? '0.9em', borderRadius: radius ?? '4px' }"
    ></span>
  </span>
  <span
    v-else
    class="skeleton"
    :class="`skeleton--${tone}`"
    aria-hidden="true"
    :style="{
      width,
      height: variant === 'circle' ? width : (height ?? '1rem'),
      borderRadius: variant === 'circle' ? '50%' : (radius ?? '10px'),
    }"
  ></span>
</template>

<style scoped lang="scss">
.skeleton {
  display: block;
  flex-shrink: 0;
  max-width: 100%;
  background: linear-gradient(100deg, $key-050 30%, lighten($key-050, 4%) 50%, $key-050 70%);
  background-size: 300% 100%;
  animation: brillo 1.4s ease-in-out infinite;

  &--dark {
    background-image: linear-gradient(
      100deg,
      rgba(255, 255, 255, 0.06) 30%,
      rgba(255, 255, 255, 0.12) 50%,
      rgba(255, 255, 255, 0.06) 70%
    );
  }

  @include reduced-motion {
    animation: none;
  }
}

.skeleton-text {
  display: flex;
  flex-direction: column;
  gap: 0.55em;
  width: 100%;
}

@keyframes brillo {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: 0 0;
  }
}
</style>
