<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useCorpus } from "../corpus.composable";
import { toLangKey, useSparv } from "../sparv.composable";
import AnalysisSelector from "../AnalysisSelector.vue";
import {
  type ConfigOptions,
  type CorpusSourceFormat,
  SEGMENTERS,
  emptyConfig,
  isSegmentable,
} from "@/api/corpusConfig";
import type { ConfigSentenceSegmenter } from "@/api/sparvConfig.types";
import HelpBox from "@/components/HelpBox.vue";
import useResourceIdParam from "@/resource/resourceIdParam.composable";
import useAlert from "@/alert/alert.composable";
import PendingContent from "@/spin/PendingContent.vue";
import { type ByLang } from "@/util";
import TerminalOutput from "@/components/TerminalOutput.vue";
import useLocale from "@/i18n/locale.composable";
import TabsBar from "@/components/TabsBar.vue";
import LayoutBox from "@/components/LayoutBox.vue";
import useSources from "@/resource/sources.composable";
import { useUserStore } from "@/store/user.store";
import { useAppConfig } from "@/app/useAppConfig";
import NameInput from "@/resource/input/NameInput.vue";
import DescriptionInput from "@/resource/input/DescriptionInput.vue";
import CorpusFormatInput from "../input/CorpusFormatInput.vue";
import CorpusLanguageInput from "../input/CorpusLanguageInput.vue";
import CorpusTextAnnotationInput from "../input/CorpusTextAnnotationInput.vue";
import FormInput from "@/components/FormInput.vue";
import ActionButton from "@/components/ActionButton.vue";

type TabKey = "metadata" | "settings" | "analyses";

type Form = {
  name: ByLang;
  description: ByLang;
  format: CorpusSourceFormat;
  textAnnotation: string;
  sentenceSegmenter: ConfigSentenceSegmenter | "";
  datetime: { from: string; to: string };
  /** The key of the selected language and variety */
  langkey: string;
  analyses: string[];
};

const { appConfig } = useAppConfig();
const id = useResourceIdParam();
const { findAnalyses } = useSparv();
const { loadConfigOptions, saveConfigOptions } = useCorpus(id);
const { extensions } = useSources("corpus", id);
const { pushAlert, showAlert } = useAlert();
const { t } = useI18n();
const { locale3 } = useLocale();
const { canWrite } = useUserStore();

const tabSelected = ref<TabKey>("metadata");

/** Original values from the current config, or defaults if loading/parsing failed */
const original = ref<ConfigOptions>();

/** Model of form values being edited */
const model = reactive<Form>(getFormModel(emptyConfig()));

onMounted(async () => {
  // Load and parse existing config
  original.value = await loadConfigOptions().catch((error) => {
    showAlert(t("resource.config.parse.error"));
    console.error(`Error parsing config for "${id}":`, error);
    return emptyConfig();
  });

  // Populate form model
  if (original.value) {
    Object.assign(model, getFormModel(original.value));
    // Identify selected analyses async
    const analyses = await findAnalyses(original.value);
    model.analyses = analyses.map((a) => a.id);
  }
});

/** Get form values from loaded/new config */
function getFormModel(configOptions: ConfigOptions): Form {
  // Pre-select format option from source files, if any
  const ext = extensions.value[0] as CorpusSourceFormat | undefined;
  const format = ext || configOptions.format;

  // Get selected language code
  const { language, variety } = configOptions;
  const langkey = language
    ? toLangKey(language, variety)
    : appConfig.defaultLanguage || "";

  return {
    name: { ...configOptions.name },
    description: { ...configOptions.description },
    format: format,
    textAnnotation: configOptions.textAnnotation || "",
    sentenceSegmenter: configOptions.sentenceSegmenter || "",
    datetime: configOptions.datetime || { from: "", to: "" },
    langkey,
    analyses: [], // Requires async, get separately
  };
}

/** Build config from input and save to backend */
async function submit() {
  // Split language-variety code
  const [language, variety] = model.langkey.split("-");

  // Get the annotation strings of each analysis
  const analyses = await findAnalyses({ language, variety });
  const annotations = analyses
    .filter((a) => model.analyses.includes(a.id))
    .flatMap((a) => a.annotations);

  const config: ConfigOptions = {
    name: model.name,
    description: model.description,
    format: model.format,
    textAnnotation: model.textAnnotation || undefined,
    sentenceSegmenter: model.sentenceSegmenter || undefined,
    // Use datetime if both are set
    datetime:
      model.datetime.from && model.datetime.to ? model.datetime : undefined,
    language,
    variety,
    annotations,
  };

  try {
    await saveConfigOptions(config);
    pushAlert(t("config.saved"), "success");
  } catch (e) {
    showAlert(e);
  }
}
</script>

<template>
  <PendingContent :on="`${id}/config`">
    <TabsBar
      :tabs="[
        { key: 'metadata', label: $t('config.metadata') },
        { key: 'settings', label: $t('settings') },
        { key: 'analyses', label: $t('config.analyses') },
      ]"
      v-model="tabSelected"
      use-hash
    />

    <form @submit.prevent="submit()">
      <LayoutBox
        v-show="tabSelected == 'metadata'"
        :aria-label="$t('metadata')"
        class="grid gap-4"
      >
        <HelpBox>
          <p>{{ $t("config.metadata.help") }}</p>
        </HelpBox>

        <!-- Use current UI language, so if it's "swe", show input for `name.swe` etc -->
        <NameInput v-model="model.name[locale3]" />
        <DescriptionInput v-model="model.description[locale3]" />

        <FormInput
          :label="$t('identifier')"
          :help="$t('metadata.identifier.help')"
          no-labelable
        >
          <TerminalOutput>{{ id }}</TerminalOutput>
        </FormInput>
      </LayoutBox>

      <LayoutBox
        v-show="tabSelected == 'settings'"
        :aria-label="$t('settings')"
        class="grid gap-4"
      >
        <HelpBox>
          <p>{{ $t("config.configuration.help") }}</p>
        </HelpBox>

        <CorpusFormatInput v-model="model.format" :extensions />

        <CorpusTextAnnotationInput
          v-if="model.format == 'xml'"
          v-model="model.textAnnotation"
        />

        <FormInput
          v-if="isSegmentable(model.format)"
          :label="$t('segmenter_sentence')"
          :help="$t('segmenter_sentence_help')"
        >
          <template #default="{ id }">
            <select :id v-model="model.sentenceSegmenter" class="w-72">
              <option value="">{{ $t("none") }}</option>
              <option v-for="value in SEGMENTERS" :key="value" :value>
                {{ $t(`segmenter_${value}`) }}
              </option>
            </select>
          </template>
        </FormInput>

        <FormInput :label="$t('timespan')" :help="$t('timespan_help')">
          <template #default="{ id }">
            <div class="flex items-baseline gap-1">
              <input
                :id
                type="date"
                ref="datetimeFrom"
                v-model="model.datetime.from"
                :max="model.datetime.to"
                :required="!!model.datetime.to"
                class="w-36"
              />
              <span class="font-medium">–</span>
              <input
                type="date"
                ref="datetimeTo"
                v-model="model.datetime.to"
                :min="model.datetime.from"
                :required="!!model.datetime.from"
                class="w-36"
              />
            </div>
          </template>
        </FormInput>
      </LayoutBox>

      <PendingContent on="sparv/analyses">
        <LayoutBox
          v-show="tabSelected == 'analyses'"
          :aria-label="$t('config.analyses')"
          class="grid gap-4"
        >
          <HelpBox>
            <i18n-t keypath="config.analyses.info" scope="global">
              <template #custom_config>
                <router-link :to="`/library/corpus/${id}/config/custom`">
                  {{ $t("config.custom") }}
                </router-link>
              </template>
            </i18n-t>
          </HelpBox>

          <CorpusLanguageInput v-model="model.langkey" />

          <AnalysisSelector
            v-if="model.langkey"
            :langkey="model.langkey"
            v-model="model.analyses"
          />
        </LayoutBox>
      </PendingContent>

      <div class="flex justify-center mt-4 mb-2">
        <ActionButton
          type="submit"
          :disabled="!canWrite('corpus', id)"
          class="button-primary"
        >
          {{ $t("save") }}
        </ActionButton>
      </div>
    </form>
  </PendingContent>
</template>
