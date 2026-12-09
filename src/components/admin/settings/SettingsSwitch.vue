<script setup lang="ts">
// Interruptor accesible (role="switch") del panel de configuración.
withDefaults(
  defineProps<{
    checked: boolean
    label: string
    size?: 'md' | 'sm'
    disabled?: boolean
  }>(),
  { size: 'sm', disabled: false },
)
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    type="button"
    class="switch"
    :class="`switch--${size}`"
    role="switch"
    :aria-checked="checked"
    :aria-label="label"
    :disabled="disabled"
    @click="emit('toggle')"
  >
    <span class="knob"></span>
  </button>
</template>

<style scoped lang="scss">
@mixin toggle-size($width, $height) {
  width: $width;
  height: $height;

  .knob {
    width: $height - 6px;
    height: $height - 6px;
  }

  &[aria-checked='true'] .knob {
    transform: translateX($width - $height);
  }
}

.switch {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  padding: 3px;
  border: 0;
  border-radius: $radius-pill;
  background: $key-200;
  cursor: pointer;
  transition: background $duration-base $ease-out;
  @include focus-ring;

  .knob {
    border-radius: $radius-pill;
    background: $paper-white;
    box-shadow: $shadow-xs;
    transition: transform $duration-base $ease-out;
  }

  &[aria-checked='true'] {
    background: $ok;
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }

  &--md {
    @include toggle-size(56px, 32px);
  }

  &--sm {
    @include toggle-size(42px, 24px);
  }

  @include reduced-motion {
    transition: none;

    .knob {
      transition: none;
    }
  }
}
</style>
