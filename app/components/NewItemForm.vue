<script lang="ts" setup>
import { ref } from 'vue'

const emit = defineEmits<{
  submit: [title: string]
}>()

const title = ref('')

const handleSubmit = () => {
  if (title.value.trim()) {
    emit('submit', title.value.trim())
    title.value = ''
  }
}
</script>

<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-8">
    <div class="flex gap-2">
      <input
        v-model="title"
        @keyup.enter="handleSubmit"
        type="text"
        placeholder="Название новой заметки..."
        class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <UiButton variant="primary" @click="handleSubmit">
        Добавить
      </UiButton>
    </div>
  </div>
</template>
