<script lang="ts" setup>
import { useTodoStore, type TodoItem } from '../stores/todo'
import { ref } from 'vue'

const todoStore = useTodoStore()
const deleteModal = ref({ isOpen: false, itemId: '' })

// Добавить новую заметку
const addNewItem = (title: string) => {
  todoStore.addItem(title)
}

// Открыть модальное окно удаления
const openDeleteModal = (itemId: string) => {
  deleteModal.value = { isOpen: true, itemId }
}

// Закрыть модальное окно
const closeDeleteModal = () => {
  deleteModal.value = { isOpen: false, itemId: '' }
}

// Подтвердить удаление
const confirmDelete = () => {
  if (deleteModal.value.itemId) {
    todoStore.deleteItem(deleteModal.value.itemId)
    closeDeleteModal()
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-100 py-8">
    <div class="container mx-auto max-w-4xl px-4">
      <!-- Заголовок -->
      <h1 class="text-4xl font-bold text-gray-800 mb-8">Мои Заметки</h1>

      <!-- Форма добавления новой заметки -->
      <NewItemForm @submit="addNewItem" />

      <!-- Список заметок -->
      <div class="space-y-4">
        <div
          v-if="todoStore.items.length === 0"
          class="bg-white rounded-lg shadow-md p-8 text-center text-gray-500"
        >
          <p class="text-lg">Нет заметок. Создайте первую!</p>
        </div>

        <ItemCard
          v-for="item in todoStore.items"
          :key="item.id"
          :item="item"
          @delete="openDeleteModal"
        />
      </div>
    </div>

    <!-- Модальное окно подтверждения удаления -->
    <ConfirmModal
      :is-open="deleteModal.isOpen"
      title="Удалить заметку?"
      message="Это действие нельзя отменить. Все задачи в этой заметке также будут удалены."
      confirm-text="Удалить"
      cancel-text="Отмена"
      @confirm="confirmDelete"
      @cancel="closeDeleteModal"
    />
  </div>
</template>
  