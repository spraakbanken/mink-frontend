<script lang="ts" setup>
import FormInput from "@/components/FormInput.vue";

const model = defineModel<string>();
</script>

<template>
  <FormInput :label="$t('name')" :help="$t('metadata.name.help')">
    <template #default="{ id }">
      <input :id v-model="model" class="w-72" />
    </template>
  </FormInput>
</template>
