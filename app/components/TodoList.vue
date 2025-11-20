<script lang="ts" setup>
import type { Todo } from '../stores/todo'

const props = defineProps<{
  todos: Todo[]
  pendingTodos: Todo[]
  hasChanges: boolean
  editingTodoId: string | null
  editingTodoTitle: string
  editingTodoHistoryIndex: number
  editingTodoTitleHistoryLength: number
  keyDownHandler?: (event: KeyboardEvent) => void
}>()

const emit = defineEmits<{
  'save-pending': []
  'cancel-pending': []
  'toggle-todo': [todoId: string, isPending: boolean]
  'start-edit-todo': [todoId: string, title: string]
  'remove-pending-todo': [todoId: string]
  'delete-todo': [todoId: string]
  'save-todo': []
  'undo-todo-change': []
  'redo-todo-change': []
  'cancel-edit-todo': []
  'update:editingTodoTitle': [value: string]
}>()

const updateEditingTitle = (event: Event) => {
  emit('update:editingTodoTitle', (event.target as HTMLInputElement).value)
}

const handleKeyDown = (event: KeyboardEvent) => {
  props.keyDownHandler?.(event)
}

const isPendingTodo = (todoId: string) => {
  return props.pendingTodos.some(todo => todo.id === todoId)
}
</script>

<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-800">
        Задачи ({{ todos.length }})
      </h2>
      <div v-if="hasChanges" class="flex gap-2">
        <UiButton variant="green" @click="emit('save-pending')">
          Сохранить
        </UiButton>
        <UiButton variant="grey" @click="emit('cancel-pending')">
          Отмена
        </UiButton>
      </div>
    </div>

    <div v-if="todos.length === 0" class="text-gray-500 text-center py-8">
      Нет задач. Добавьте первую!
    </div>

    <ul v-else class="space-y-2">
      <li
        v-for="todo in todos"
        :key="todo.id"
        :class="[
          'flex items-center gap-3 p-3 rounded-lg transition-colors',
          isPendingTodo(todo.id)
            ? 'bg-yellow-50 hover:bg-yellow-100'
            : 'bg-gray-50 hover:bg-gray-100',
        ]"
      >
        <template v-if="editingTodoId !== todo.id">
          <input
            type="checkbox"
            :checked="todo.completed"
            @change="emit('toggle-todo', todo.id, isPendingTodo(todo.id))"
            class="w-5 h-5 text-blue-500 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
          />
          <span
            :class="[
              'flex-1 text-gray-800 cursor-pointer',
              todo.completed && 'line-through text-gray-400',
            ]"
            @click="emit('start-edit-todo', todo.id, todo.title)"
          >
            {{ todo.title }}
          </span>
          <span
            v-if="isPendingTodo(todo.id)"
            class="text-xs bg-yellow-300 text-yellow-900 px-2 py-1 rounded font-semibold"
          >
            Новая
          </span>
          <button
            @click="
              isPendingTodo(todo.id)
                ? emit('remove-pending-todo', todo.id)
                : emit('delete-todo', todo.id)
            "
            :class="[
              'transition-colors',
              isPendingTodo(todo.id)
                ? 'text-yellow-600 hover:text-yellow-800'
                : 'text-red-500 hover:text-red-700',
            ]"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </template>

        <template v-else>
          <input
            type="checkbox"
            :checked="todo.completed"
            disabled
            class="w-5 h-5 text-gray-300 rounded cursor-not-allowed"
          />
          <input
            :value="editingTodoTitle"
            type="text"
            class="flex-1 px-2 py-1 border-2 border-blue-500 rounded focus:outline-none"
            @input="updateEditingTitle"
            @keyup.enter="emit('save-todo')"
            @keyup.escape="emit('cancel-edit-todo')"
            @keydown="handleKeyDown"
            autofocus
          />
          <button
            @click="emit('save-todo')"
            class="text-green-500 hover:text-green-700 transition-colors"
            title="Сохранить"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
          <button
            @click="emit('undo-todo-change')"
            :class="[
              'transition-colors',
              editingTodoHistoryIndex <= 0
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-blue-500 hover:text-blue-700',
            ]"
            :disabled="editingTodoHistoryIndex <= 0"
            title="Отменить изменение (Cmd+Z / Ctrl+Z)"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
          <button
            @click="emit('redo-todo-change')"
            :class="[
              'transition-colors',
              editingTodoHistoryIndex >= editingTodoTitleHistoryLength - 1
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-green-500 hover:text-green-700',
            ]"
            :disabled="editingTodoHistoryIndex >= editingTodoTitleHistoryLength - 1"
            title="Повторить изменение (Shift+Cmd+Z / Shift+Ctrl+Z)"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
          <button
            @click="emit('cancel-edit-todo')"
            class="text-gray-500 hover:text-gray-700 transition-colors"
            title="Отмена"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </template>
      </li>
    </ul>
  </div>
</template>

