<script setup lang="ts">
import { computed, ref } from "vue";
import { computedAsync, watchImmediate } from "@vueuse/core";
import TextFileBox from "@/components/TextFileBox.vue";
import { getFilenameExtension } from "@/util";
import PendingContent from "@/spin/PendingContent.vue";
import useLocale from "@/i18n/locale.composable";
import useAlert from "@/alert/alert.composable";
import useSources from "@/resource/sources.composable";
import type { ResourceType } from "@/api/api.types";
import { isReadable } from "@/file";
import { useFileDisplay } from "@/file/fileDisplay.composable";
import useNotFound from "@/components/notfound.composable";
import TabsBar from "@/components/TabsBar.vue";

const props = defineProps<{
  type: ResourceType;
  id: string;
  filename: string;
}>();

const { sources, downloadSource } = useSources(props.type, props.id);
const { getDisplayComponent } = useFileDisplay();
const { filesize, formatDate } = useLocale();
const { showAlert } = useAlert();
const { showNotFoundPage } = useNotFound();

const tab = ref("display");

const metadata = computed(() =>
  sources.value.find((source) => source.name === props.filename),
);
const isBinary = computed(() => {
  const extension = getFilenameExtension(props.filename);
  return !isReadable(extension);
});

const displayComponent = computedAsync(() =>
  getDisplayComponent(props.filename),
);

// Show error if given filename is not found
watchImmediate([sources, metadata], () => {
  if (sources.value.length && !metadata.value) showNotFoundPage();
});

async function loadFile() {
  return (
    metadata.value &&
    (await downloadSource(metadata.value, isBinary.value).catch(showAlert))
  );
}
</script>

<template>
  <h2>{{ filename }}</h2>
  <table v-if="metadata" class="w-full my-4">
    <tbody>
      <tr>
        <th>{{ $t("fileSize") }}</th>
        <td>{{ filesize(metadata.size) }}</td>
      </tr>
      <tr>
        <th>{{ $t("uploaded") }}</th>
        <td>
          {{ formatDate(metadata.last_modified) }}
        </td>
      </tr>
    </tbody>
  </table>

  <template v-if="displayComponent">
    <TabsBar
      :tabs="[
        { key: 'display', label: $t('file.display') },
        { key: 'text', label: $t('file.content') },
      ]"
      v-model="tab"
    />
    <hr class="border-zinc-300 dark:border-zinc-700 mb-2" />

    <div v-if="tab == 'display'" :aria-label="$t('file.display')">
      <component :is="displayComponent" :loadContent="loadFile" />
    </div>
  </template>

  <div
    v-if="!displayComponent || tab == 'text'"
    :aria-label="$t('file.content')"
  >
    <PendingContent :on="`${id}/sources/${filename}`">
      <TextFileBox
        v-if="metadata"
        :load="loadFile"
        :filename="metadata.name"
        :no-load="isBinary"
        :size="metadata.size"
        :language="getFilenameExtension(filename)"
      />
    </PendingContent>
  </div>
</template>
