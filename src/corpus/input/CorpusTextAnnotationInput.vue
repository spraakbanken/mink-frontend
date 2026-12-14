<script lang="ts" setup>
import FormInput from "@/components/FormInput.vue";

const model = defineModel<string>();
</script>

<template>
  <FormInput
    :label="$t('config.text_annotation')"
    :help="$t('config.text_annotation.help')"
    required
  >
    <template #default="{ id }">
      <div class="flex items-center gap-1">
        <span class="font-mono">&lt;</span>
        <input
          :id
          type="text"
          v-model="model"
          pattern="\S+"
          required
          class="w-40 font-mono"
        />
        <span class="font-mono">&gt;</span>
      </div>
    </template>
  </FormInput>
</template>
