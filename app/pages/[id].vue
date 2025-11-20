<script lang="ts" setup>
import { useTodoStore, type Todo } from '../stores/todo'
import AddTodoForm from '../components/AddTodoForm.vue'
import TodoList from '../components/TodoList.vue'
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'

const route = useRoute()
const router = useRouter()
const todoStore = useTodoStore()
const itemId = route.params.id as string

const item = computed(() => todoStore.getItemById(itemId))
const newTodoTitle = ref('')
const deleteModal = ref({ isOpen: false, type: '', targetId: '' })
const isEditing = ref(false)
const editingTitle = ref('')
const editingTitleBackup = ref('')
const editingTodoId = ref<string | null>(null)
const editingTodoTitle = ref('')
const editingTodoTitleBackup = ref('')
const editingTodoTitleHistory = ref<string[]>([])
const editingTodoHistoryIndex = ref(-1)
const hasChanges = ref(false)
const pendingTodos = ref<Todo[]>([])
const cancelEditModal = ref(false)
const cancelPendingModal = ref(false)
const cancelTodoEditModal = ref(false)

// Получить все todos (сохраненные + новые)
const allTodos = computed(() => {
  if (!item.value) return []
  return [...item.value.todos, ...pendingTodos.value]
})

// Обработчик клавиш Cmd+Z / Ctrl+Z и Shift+Cmd+Z / Shift+Ctrl+Z
const handleKeyDown = (e: KeyboardEvent) => {
  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform)
  
  // Проверяем нажата ли клавиша Z (проверяем и key и code)
  const isZKey = e.key.toLowerCase() === 'z' || e.code === 'KeyZ'
  
  // Проверяем Ctrl+Z или Cmd+Z (без Shift)
  const isUndo = isZKey && !e.shiftKey && ((isMac && e.metaKey) || (!isMac && e.ctrlKey))
  
  // Проверяем Shift+Ctrl+Z или Shift+Cmd+Z
  const isRedo = isZKey && e.shiftKey && ((isMac && e.metaKey) || (!isMac && e.ctrlKey))

  if ((isUndo || isRedo) && editingTodoId.value) {
    e.preventDefault()
    if (isUndo) {
      undoTodoChange()
    } else if (isRedo) {
      redoTodoChange()
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

// Очистка при размонтировании
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeyDown)
})

// Отслеживать изменения текста todo для истории
watch(editingTodoTitle, (newValue, oldValue) => {
  // Только отслеживаем изменения, если мы в режиме редактирования
  if (editingTodoId.value && oldValue !== newValue) {
    // Если мы в конце истории, добавляем новое значение
    if (editingTodoHistoryIndex.value === editingTodoTitleHistory.value.length - 1) {
      editingTodoTitleHistory.value.push(newValue)
      editingTodoHistoryIndex.value++
    } else {
      // Если мы отменили и потом вводим новый текст, удаляем историю после текущей позиции
      editingTodoTitleHistory.value = editingTodoTitleHistory.value.slice(0, editingTodoHistoryIndex.value + 1)
      editingTodoTitleHistory.value.push(newValue)
      editingTodoHistoryIndex.value++
    }
  }
})
const initializeEditTitle = () => {
  if (item.value) {
    editingTitle.value = item.value.title
    editingTitleBackup.value = item.value.title
  }
}

// Начать редактирование заголовка
const startEdit = () => {
  initializeEditTitle()
  isEditing.value = true
}

// Сохранить изменения заголовка
const saveTitle = () => {
  if (editingTitle.value.trim()) {
    todoStore.updateItemTitle(itemId, editingTitle.value.trim())
    isEditing.value = false
  }
}

// Отмена редактирования заголовка
const cancelEdit = () => {
  if (editingTitle.value !== editingTitleBackup.value) {
    cancelEditModal.value = true
  } else {
    isEditing.value = false
  }
}

// Подтвердить отмену редактирования
const confirmCancelEdit = () => {
  isEditing.value = false
  cancelEditModal.value = false
}

// Отменить отмену (продолжить редактирование)
const continuEdit = () => {
  cancelEditModal.value = false
}

// Начать редактирование todo
const startEditTodo = (todoId: string, title: string) => {
  editingTodoId.value = todoId
  editingTodoTitle.value = title
  editingTodoTitleBackup.value = title
  editingTodoTitleHistory.value = [title]
  editingTodoHistoryIndex.value = 0
}

// Сохранить изменения todo
const saveTodo = () => {
  if (editingTodoTitle.value.trim() && editingTodoId.value) {
    todoStore.updateTodo(itemId, editingTodoId.value, { title: editingTodoTitle.value.trim() })
    editingTodoId.value = null
    editingTodoTitle.value = ''
  }
}

// Отмена редактирования todo
const cancelEditTodo = () => {
  if (editingTodoTitle.value !== editingTodoTitleBackup.value) {
    cancelTodoEditModal.value = true
  } else {
    editingTodoId.value = null
    editingTodoTitle.value = ''
    editingTodoTitleBackup.value = ''
  }
}

// Подтвердить отмену редактирования todo
const confirmCancelEditTodo = () => {
  editingTodoId.value = null
  editingTodoTitle.value = ''
  editingTodoTitleBackup.value = ''
  cancelTodoEditModal.value = false
}

// Продолжить редактирование todo
const continuTodoEdit = () => {
  cancelTodoEditModal.value = false
}

// Отменить внесенное изменение (Ctrl+Z / Cmd+Z для todo)
const undoTodoChange = () => {
  if (editingTodoId.value && editingTodoHistoryIndex.value > 0) {
    editingTodoHistoryIndex.value--
    const value = editingTodoTitleHistory.value[editingTodoHistoryIndex.value]
    if (value !== undefined) {
      editingTodoTitle.value = value
    }
  }
}

// Повторить отмененное изменение (Shift+Ctrl+Z / Shift+Cmd+Z для todo)
const redoTodoChange = () => {
  if (editingTodoId.value && editingTodoHistoryIndex.value < editingTodoTitleHistory.value.length - 1) {
    editingTodoHistoryIndex.value++
    const value = editingTodoTitleHistory.value[editingTodoHistoryIndex.value]
    if (value !== undefined) {
      editingTodoTitle.value = value
    }
  }
}

// Добавить новую задачу во временный список
const addNewTodo = () => {
  if (newTodoTitle.value.trim()) {
    const newTodo: Todo = {
      id: Date.now().toString(),
      title: newTodoTitle.value.trim(),
      completed: false,
    }
    pendingTodos.value.push(newTodo)
    newTodoTitle.value = ''
    hasChanges.value = true
  }
}

// Удалить новую задачу из временного списка
const removePendingTodo = (todoId: string) => {
  const index = pendingTodos.value.findIndex(t => t.id === todoId)
  if (index !== -1) {
    pendingTodos.value.splice(index, 1)
  }
}

// Сохранить все новые задачи в store
const savePendingTodos = () => {
  for (const todo of pendingTodos.value) {
    todoStore.addTodoToItem(itemId, todo)
  }
  pendingTodos.value = []
  hasChanges.value = false
}

// Отменить добавление новых задач
const cancelPendingTodos = () => {
  cancelPendingModal.value = true
}

// Подтвердить отмену новых задач
const confirmCancelPending = () => {
  pendingTodos.value = []
  hasChanges.value = false
  cancelPendingModal.value = false
}

// Продолжить с новыми задачами
const continuWithPending = () => {
  cancelPendingModal.value = false
}

// Переключить статус todo
const toggleTodo = (todoId: string, isPending: boolean) => {
  if (isPending) {
    const todo = pendingTodos.value.find(t => t.id === todoId)
    if (todo) {
      todo.completed = !todo.completed
    }
  } else if (item.value) {
    const todo = item.value.todos.find((t: Todo) => t.id === todoId)
    if (todo) {
      todoStore.updateTodo(itemId, todoId, { completed: !todo.completed })
    }
  }
}

// Открыть модальное окно удаления
const openDeleteModal = (type: 'todo' | 'item', targetId: string) => {
  deleteModal.value = { isOpen: true, type, targetId }
}

// Закрыть модальное окно
const closeDeleteModal = () => {
  deleteModal.value = { isOpen: false, type: '', targetId: '' }
}

// Подтвердить удаление
const confirmDelete = () => {
  if (deleteModal.value.type === 'todo') {
    todoStore.deleteTodo(itemId, deleteModal.value.targetId)
  } else if (deleteModal.value.type === 'item') {
    todoStore.deleteItem(itemId)
    router.push('/')
  }
  closeDeleteModal()
}

// Вернуться на главную
const goBack = () => {
  router.back()
}
</script>

<template>
  <div v-if="item" class="min-h-screen bg-gray-100 py-8">
    <div class="container mx-auto max-w-4xl px-4">
      <!-- Кнопка возврата -->
      <button
        @click="goBack"
        class="text-blue-600 hover:text-blue-800 mb-6 flex items-center gap-1"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M7.707 7.293a1 1 0 010 1.414L5.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z"
            clip-rule="evenodd"
          />
        </svg>
        Назад
      </button>

      <!-- Заголовок и описание -->
      <ItemHeader
        :item="item"
        :is-editing="isEditing"
        :editing-title="editingTitle"
        @start-edit="startEdit"
        @save-title="saveTitle"
        @cancel-edit="cancelEdit"
        @delete="openDeleteModal('item', item.id)"
        @update:editing-title="editingTitle = $event"
      />

      <AddTodoForm
        v-model="newTodoTitle"
        @submit="addNewTodo"
      />

      <!-- Список задач -->
      <TodoList
        :todos="allTodos"
        :pending-todos="pendingTodos"
        :has-changes="hasChanges"
        :editing-todo-id="editingTodoId"
        :editing-todo-title="editingTodoTitle"
        :editing-todo-history-index="editingTodoHistoryIndex"
        :editing-todo-title-history-length="editingTodoTitleHistory.length"
        :key-down-handler="handleKeyDown"
        @save-pending="savePendingTodos"
        @cancel-pending="cancelPendingTodos"
        @toggle-todo="toggleTodo"
        @start-edit-todo="startEditTodo"
        @remove-pending-todo="removePendingTodo"
        @delete-todo="id => openDeleteModal('todo', id)"
        @save-todo="saveTodo"
        @undo-todo-change="undoTodoChange"
        @redo-todo-change="redoTodoChange"
        @cancel-edit-todo="cancelEditTodo"
        @update:editingTodoTitle="value => (editingTodoTitle = value)"
      />
    </div>
  </div>

  <div v-else class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="text-center">
      <h1 class="text-3xl font-bold text-gray-800 mb-4">Заметка не найдена</h1>
      <NuxtLink to="/" class="text-blue-600 hover:text-blue-800">
        Вернуться на главную
      </NuxtLink>
    </div>
  </div>

  <!-- Модальные окна подтверждения -->
  <ConfirmModal
    v-if="deleteModal.type === 'todo'"
    :is-open="deleteModal.isOpen"
    title="Удалить задачу?"
    message="Это действие нельзя отменить."
    confirm-text="Удалить"
    cancel-text="Отмена"
    @confirm="confirmDelete"
    @cancel="closeDeleteModal"
  />

  <ConfirmModal
    v-else-if="deleteModal.type === 'item'"
    :is-open="deleteModal.isOpen"
    title="Удалить заметку?"
    message="Это действие нельзя отменить. Все задачи в этой заметке также будут удалены."
    confirm-text="Удалить"
    cancel-text="Отмена"
    @confirm="confirmDelete"
    @cancel="closeDeleteModal"
  />

  <!-- Модальное окно подтверждения отмены редактирования -->
  <ConfirmModal
    :is-open="cancelEditModal"
    title="Отменить редактирование?"
    message="Вы не сохранили изменения. Они будут потеряны."
    confirm-text="Отменить"
    cancel-text="Продолжить редактирование"
    @confirm="confirmCancelEdit"
    @cancel="continuEdit"
  />

  <!-- Модальное окно подтверждения отмены новых задач -->
  <ConfirmModal
    :is-open="cancelPendingModal"
    title="Отменить добавление новых задач?"
    :message="`Вы уверены? ${pendingTodos.length} новых задач будут удалены.`"
    confirm-text="Отменить"
    cancel-text="Продолжить"
    @confirm="confirmCancelPending"
    @cancel="continuWithPending"
  />

  <!-- Модальное окно подтверждения отмены редактирования todo -->
  <ConfirmModal
    :is-open="cancelTodoEditModal"
    title="Отменить редактирование?"
    message="Вы не сохранили изменения. Они будут потеряны."
    confirm-text="Отменить"
    cancel-text="Продолжить редактирование"
    @confirm="confirmCancelEditTodo"
    @cancel="continuTodoEdit"
  />
</template>