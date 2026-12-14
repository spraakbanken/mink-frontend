<script lang="ts" setup>
import { useSparv } from "../sparv.composable";
import FormInput from "@/components/FormInput.vue";

const model = defineModel<string>();

const { languageOptions } = useSparv();
</script>

<template>
  <FormInput :label="$t('config.language')" :help="$t('config.language.help')">
    <template #default="{ id }">
      <select :id v-model="model" class="w-72">
        <option
          v-for="{ value, label } in languageOptions"
          :key="value"
          :value="value"
        >
          {{ label }}
        </option>
      </select>
    </template>
  </FormInput>
</template>
