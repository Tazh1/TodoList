<script lang="ts" setup>
defineProps<{
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="emit('cancel')"
    >
      <div
        class="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full mx-4"
        @click.stop
      >
        <h2 class="text-xl font-bold text-gray-800 mb-2">{{ title }}</h2>
        <p class="text-gray-600 mb-6">{{ message }}</p>

        <div class="flex gap-3 justify-end">
          <UiButton variant="grey" @click="emit('cancel')">
            {{ cancelText || 'Отмена' }}
          </UiButton>
          <UiButton variant="red" @click="emit('confirm')">
            {{ confirmText || 'Удалить' }}
          </UiButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
