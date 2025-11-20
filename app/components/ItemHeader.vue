<script lang="ts" setup>
import { type TodoItem } from '../stores/todo'

interface Props {
  item: TodoItem
  isEditing: boolean
  editingTitle: string
}

defineProps<Props>()

const emit = defineEmits<{
  'update:editingTitle': [value: string]
  startEdit: []
  saveTitle: []
  cancelEdit: []
  delete: []
}>()
</script>

<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <div class="flex justify-between items-start">
      <div class="flex-1">
        <!-- Режим просмотра -->
        <div v-if="!isEditing" class="flex items-center gap-3">
          <h1 class="text-4xl font-bold text-gray-800">{{ item.title }}</h1>
          <button
            @click="emit('startEdit')"
            class="text-blue-500 hover:text-blue-700 transition-colors"
            title="Редактировать заголовок"
          >
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"
              />
            </svg>
          </button>
        </div>

        <!-- Режим редактирования -->
        <div v-else class="flex gap-2 items-center">
          <input
            :value="editingTitle"
            type="text"
            class="flex-1 text-4xl font-bold px-3 py-2 border-2 border-blue-500 rounded-lg focus:outline-none"
            @input="(e) => emit('update:editingTitle', (e.target as HTMLInputElement).value)"
            @keyup.enter="emit('saveTitle')"
            @keyup.escape="emit('cancelEdit')"
            autofocus
          />
          <UiIconApply @click="emit('saveTitle')" />
          <UiIconCancel @click="emit('cancelEdit')" />
        </div>

        <p class="text-gray-500 mt-2">
          Создано: {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
        </p>
      </div>
      <div class="ml-4">
        <UiIconTrash @click="emit('delete')" />
      </div>
    </div>
  </div>
</template>
