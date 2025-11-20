<script lang="ts" setup>
interface Props {
  variant?: 'primary' | 'green' | 'grey' | 'red'
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  disabled: false,
})

const buttonClasses = {
  primary: 'bg-blue-500 text-white hover:bg-blue-600',
  green: 'bg-green-500 text-white hover:bg-green-600',
  grey: 'bg-gray-400 text-white hover:bg-gray-500',
  red: 'bg-red-500 text-white hover:bg-red-600',
}
</script>

<template>
  <button
    :disabled="disabled"
    :class="[
      'px-4 py-2 rounded-lg transition-colors font-medium text-sm',
      buttonClasses[variant],
      disabled && 'opacity-50 cursor-not-allowed',
    ]"
  >
    <slot />
  </button>
</template>
