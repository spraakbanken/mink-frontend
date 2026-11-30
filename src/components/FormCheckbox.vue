<script lang="ts" setup>
import FormInput from "@/components/FormInput.vue";

defineProps<{
  label?: string;
}>();

const model = defineModel<boolean>();
</script>

<template>
  <FormInput>
    <template #default="{ id }">
      <div>
        <input :id type="checkbox" v-model="model" class="me-2" />
        <label :for="id" class="font-medium">
          <slot name="label">{{ label }}</slot>
        </label>
      </div>
    </template>

    <template v-if="$slots.help" #help><slot name="help" /></template>
  </FormInput>
</template>
