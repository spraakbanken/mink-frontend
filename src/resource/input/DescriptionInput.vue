<script lang="ts" setup>
import FormInput from "@/components/FormInput.vue";

const model = defineModel<string>();
</script>

<template>
  <FormInput :label="$t('description')" :help="$t('metadata.description.help')">
    <template #default="{ id }">
      <textarea :id v-model="model" class="block w-full h-20" />
    </template>
  </FormInput>
</template>
