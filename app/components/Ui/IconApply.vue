<script lang="ts" setup>
defineProps<{
  disabled?: boolean
}>()

defineEmits<{
  click: []
}>()
</script>

<template>
  <button
    :disabled="disabled"
    class="text-green-500 hover:text-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    title="Сохранить"
    @click="$emit('click')"
  >
    <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
      <path
        fill-rule="evenodd"
        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
        clip-rule="evenodd"
      />
    </svg>
  </button>
</template>
