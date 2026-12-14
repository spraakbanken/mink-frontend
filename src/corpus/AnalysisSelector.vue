<script lang="ts" setup>
import { computedAsync } from "@vueuse/core";
import { computed, reactive, watch } from "vue";
import { capitalize, isEqual, pickBy } from "es-toolkit";
import { useSparv } from "./sparv.composable";
import useLocale from "@/i18n/locale.composable";
import { fromKeys, setKeys } from "@/util";
import ActionButton from "@/components/ActionButton.vue";
import FormCheckbox from "@/components/FormCheckbox.vue";

const props = defineProps<{
  langkey: string;
}>();

const model = defineModel<string[]>({ required: true });

const { findAnalyses, groupAnalyses } = useSparv();
const { th, thCompare } = useLocale();

/** Local model: map of ids to boolean */
const selection = reactive<Record<string, boolean>>(
  fromKeys(model.value, () => true),
);

const selectionKeys = computed(() => Object.keys(pickBy(selection, Boolean)));

// Sync external list model to local map model
watch(model, () => {
  if (!isEqual(model.value, selectionKeys.value))
    setKeys(selection, model.value, true);
});

// Sync local map model to external list model
watch(selectionKeys, () => {
  if (!isEqual(model.value, selectionKeys.value))
    model.value = selectionKeys.value;
});

/** Analyses for the selected language */
const analysesGrouped = computedAsync(async () => {
  const [language, variety] = props.langkey.split("-") || [];
  const analyses = await findAnalyses({ language, variety });
  const sorted = analyses
    .sort(thCompare((x) => x.name))
    .sort(thCompare((x) => x.task));
  const grouped = groupAnalyses(sorted);
  return grouped;
});

const isEmpty = computed(() =>
  Object.values(analysesGrouped.value || {}).every(
    (analyses) => !analyses.length,
  ),
);

function clear() {
  setKeys(selection, [], true);
}
</script>

<template>
  <div>
    <div class="flex items-baseline gap-2">
      <h4 class="inline me-auto text-lg font-medium">
        {{ $t("config.analyses") }}
      </h4>

      <ActionButton @click="clear()" class="text-sm in-[.max-height-mask]:me-1">
        {{ $t("config.analyses.clear") }}
      </ActionButton>
    </div>

    <template v-for="(analyses, unit) in analysesGrouped" :key="unit">
      <section v-if="analyses.length">
        <h5 class="text-lg mt-2">
          {{ $t(`config.analyses.unit.${unit}`) }}
        </h5>

        <FormCheckbox
          v-for="analysis in analyses"
          :key="analysis.id"
          v-model="selection[analysis.id]"
          class="my-2"
        >
          <template #label>
            {{ capitalize(th(analysis.task)!) }}:
            <span class="font-normal">{{ th(analysis.name) }}</span>
          </template>

          <template #help>
            {{ th(analysis.short_description) }}
            <a
              v-if="$t('config.analyses.url')"
              :href="$t('config.analyses.url', { id: analysis.id })"
              target="_blank"
            >
              ({{ $t("more_info") }})
            </a>
          </template>
        </FormCheckbox>
      </section>
    </template>

    <div v-if="isEmpty" class="italic">
      {{ $t("config.analyses.available.none") }}
    </div>
  </div>
</template>
