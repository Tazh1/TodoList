<script lang="ts" setup>
import { type TodoItem } from '../stores/todo'

defineProps<{
  item: TodoItem
}>()

const emit = defineEmits<{
  delete: [itemId: string]
}>()

const getPreviewTodos = (item: TodoItem) => {
  return item.todos.slice(0, 3)
}

const hasMoreTodos = (item: TodoItem) => {
  return item.todos.length > 3
}
</script>

<template>
  <div class="relative bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow group">
    <!-- Кнопка удаления -->
    <div class="absolute top-6 right-6">
      <UiIconTrash @click="emit('delete', item.id)" />
    </div>

    <!-- Основное содержимое (NuxtLink) -->
    <NuxtLink
      :to="`/${item.id}`"
      class="block"
    >
      <!-- Заголовок и дата -->
      <div class="flex justify-between items-start mb-4 pr-8">
        <h2 class="text-2xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors flex-1">
          {{ item.title }}
        </h2>
      </div>

      <p class="text-sm text-gray-500 mb-4">
        {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
      </p>

      <!-- Превью todos -->
      <div class="bg-gray-50 rounded-lg p-4">
        <p class="text-sm font-semibold text-gray-700 mb-2">
          Задачи ({{ item.todos.length }})
        </p>

        <div v-if="item.todos.length === 0" class="text-gray-500 text-sm">
          Нет задач
        </div>

        <ul v-else class="space-y-2">
          <li
            v-for="todo in getPreviewTodos(item)"
            :key="todo.id"
            class="text-sm text-gray-700 flex items-start"
          >
            <span class="mr-2">•</span>
            <span>{{ todo.title }}</span>
          </li>
        </ul>

        <div v-if="hasMoreTodos(item)" class="mt-2 text-sm text-blue-600 group-hover:text-blue-800">
          и еще {{ item.todos.length - 3 }} задач...
        </div>
      </div>
    </NuxtLink>
  </div>
</template>
