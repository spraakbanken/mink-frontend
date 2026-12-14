<script setup lang="ts">
import { ref } from "vue";
import { toLangKey } from "../sparv.composable";
import PageTitle from "@/components/PageTitle.vue";
import useSpin from "@/spin/spin.composable";
import PendingContent from "@/spin/PendingContent.vue";
import { type CorpusSourceFormat } from "@/api/corpusConfig";
import useCreateCorpus from "@/corpus/createCorpus.composable";
import HelpBox from "@/components/HelpBox.vue";
import useAlert from "@/alert/alert.composable";
import { useAppConfig } from "@/app/useAppConfig";
import ActionButton from "@/components/ActionButton.vue";
import NameInput from "@/resource/input/NameInput.vue";
import DescriptionInput from "@/resource/input/DescriptionInput.vue";
import CorpusFormatInput from "../input/CorpusFormatInput.vue";
import CorpusLanguageInput from "../input/CorpusLanguageInput.vue";
import CorpusTextAnnotationInput from "../input/CorpusTextAnnotationInput.vue";

const { appConfig } = useAppConfig();
const { createCorpus } = useCreateCorpus();
const { spin } = useSpin();
const { showAlert } = useAlert();

const name = ref("");
const description = ref("");
const format = ref<CorpusSourceFormat>("txt");
const langkey = ref(toLangKey(appConfig.defaultLanguage || ""));
const textAnnotation = ref("");

async function submit() {
  const [language, variety] = langkey.value.split("-");
  const createPromise = createCorpus(
    name.value.trim() || "",
    description.value.trim() || "",
    format.value,
    language,
    variety,
    textAnnotation.value,
  );

  await spin(createPromise, "create").catch(showAlert);
}
</script>

<template>
  <PageTitle>{{ $t("corpus.new") }}</PageTitle>
  <PendingContent on="create">
    <form class="grid gap-4" @submit.prevent="submit()">
      <HelpBox>
        {{ $t("corpus.help") }}
        {{ $t("resource.create.help") }}
      </HelpBox>

      <NameInput v-model="name" />
      <CorpusLanguageInput v-model="langkey" />
      <DescriptionInput v-model="description" />
      <CorpusFormatInput v-model="format" />
      <CorpusTextAnnotationInput
        v-if="format == 'xml'"
        v-model="textAnnotation"
      />

      <div class="my-4 flex justify-center">
        <ActionButton type="submit" class="button-primary">
          {{ $t("create") }}
        </ActionButton>
      </div>
    </form>
  </PendingContent>
</template>
