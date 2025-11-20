import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'
import { ref, computed } from 'vue'

export interface Todo {
  id: string
  title: string
  completed: boolean
}

export interface TodoItem {
  id: string
  title: string
  todos: Todo[]
  createdAt: number
}

export const useTodoStore = defineStore('todo', () => {
  const items = useStorage<TodoItem[]>('todolist_items', [])

  // Добавить новую заметку с todos
  const addItem = (title: string, todos: Todo[] = []) => {
    const newItem: TodoItem = {
      id: Date.now().toString(),
      title,
      todos,
      createdAt: Date.now(),
    }
    items.value.push(newItem)
    return newItem
  }

  // Получить элемент по ID
  const getItemById = (id: string) => {
    return items.value.find(item => item.id === id)
  }

  // Удалить элемент
  const deleteItem = (id: string) => {
    const index = items.value.findIndex(item => item.id === id)
    if (index !== -1) {
      items.value.splice(index, 1)
    }
  }

  // Обновить заголовок
  const updateItemTitle = (id: string, title: string) => {
    const item = items.value.find(item => item.id === id)
    if (item) {
      item.title = title
    }
  }

  // Добавить todo в заметку
  const addTodoToItem = (itemId: string, todo: Todo) => {
    const item = items.value.find(item => item.id === itemId)
    if (item) {
      item.todos.push(todo)
    }
  }

  // Обновить todo
  const updateTodo = (itemId: string, todoId: string, updates: Partial<Todo>) => {
    const item = items.value.find(item => item.id === itemId)
    if (item) {
      const todo = item.todos.find(t => t.id === todoId)
      if (todo) {
        Object.assign(todo, updates)
      }
    }
  }

  // Удалить todo
  const deleteTodo = (itemId: string, todoId: string) => {
    const item = items.value.find(item => item.id === itemId)
    if (item) {
      const index = item.todos.findIndex(t => t.id === todoId)
      if (index !== -1) {
        item.todos.splice(index, 1)
      }
    }
  }

  return {
    items: computed(() => items.value),
    addItem,
    getItemById,
    deleteItem,
    updateItemTitle,
    addTodoToItem,
    updateTodo,
    deleteTodo,
  }
})
