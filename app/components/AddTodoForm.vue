<script lang="ts" setup>
const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: []
}>()

const handleSubmit = () => {
  emit('submit')
}

const updateValue = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <h2 class="text-xl font-bold text-gray-800 mb-4">Добавить задачу</h2>
    <div class="flex gap-2">
      <input
        :value="modelValue"
        @input="updateValue"
        @keyup.enter="handleSubmit"
        type="text"
        placeholder="Название новой задачи..."
        class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <UiButton variant="primary" @click="handleSubmit">
        Добавить
      </UiButton>
    </div>
  </div>
</template>

