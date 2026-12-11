<script lang="ts" setup>
import { PhLightbulbFilament } from "@phosphor-icons/vue";
import type { CorpusSourceFormat } from "@/api/corpusConfig";
import { CORPUS_SOURCE_FORMATS } from "@/file";
import FormInput from "@/components/FormInput.vue";
import HelpBox from "@/components/HelpBox.vue";

defineProps<{
  extensions?: string[];
}>();

const model = defineModel<CorpusSourceFormat>();
</script>

<template>
  <FormInput :label="$t('fileFormat')" :help="$t('config.format.help')">
    <template #default="{ id }">
      <select :id v-model="model" class="w-72">
        <option
          v-for="ext in CORPUS_SOURCE_FORMATS"
          :key="ext"
          :value="ext"
          :disabled="!!extensions?.length && !extensions.includes(ext)"
        >
          {{ $t(ext) }} (.{{ ext }})
        </option>
      </select>
    </template>
  </FormInput>

  <HelpBox v-if="model == 'pdf'" important>
    <PhLightbulbFilament weight="bold" class="inline mb-1 mr-1" />
    {{ $t("config.format.note.pdf") }}
  </HelpBox>
</template>
