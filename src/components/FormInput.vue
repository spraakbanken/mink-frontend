<script lang="ts" setup>
import { computed, useId } from "vue";

const props = defineProps<{
  id?: string;
  label?: string;
  help?: string;
  noLabelable?: boolean;
  /** Mark visually as required. Does not automatically validate input. */
  required?: boolean;
}>();

const _id = useId();

const id = computed(() => props.id || _id);
</script>

<template>
  <div class="flex flex-col items-start">
    <component
      v-if="label || $slots.label"
      :is="noLabelable ? 'div' : 'label'"
      :for="noLabelable ? undefined : id"
      class="font-medium"
    >
      <slot name="label">{{ label }}</slot>
      <span
        v-if="required"
        :aria-label="$t('input.required')"
        :title="$t('input.required')"
        class="mx-1 text-red-600"
        >*</span
      >
    </component>

    <slot v-bind="{ id }" />

    <div v-if="help || $slots.help" class="mt-1 text-sm text-current/90">
      <slot name="help">{{ help }}</slot>
    </div>
  </div>
</template>
