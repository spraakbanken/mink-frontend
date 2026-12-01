<script setup lang="ts">
import { computed, ref } from "vue";
import { memoize } from "es-toolkit";
import { computedAsync, watchImmediate } from "@vueuse/core";
import TextFileBox from "@/components/TextFileBox.vue";
import PendingContent from "@/spin/PendingContent.vue";
import useLocale from "@/i18n/locale.composable";
import useAlert from "@/alert/alert.composable";
import useExports from "@/exports/exports.composable";
import type { ResourceType } from "@/api/api.types";
import { useExportStore } from "@/store/export.store";
import useNotFound from "@/components/notfound.composable";
import { getFilenameExtension } from "@/util";
import { useFileDisplay } from "@/file/fileDisplay.composable";
import TabsBar from "@/components/TabsBar.vue";

const props = defineProps<{
  type: ResourceType;
  id: string;
  path: string;
}>();

const { loadExports } = useExportStore();
const { loadResultFile } = useExports(props.type, props.id);
const { getDisplayComponent } = useFileDisplay();
const { filesize, formatDate } = useLocale();
const { showAlert } = useAlert();
const { showNotFoundPage } = useNotFound();

const tab = ref("display");

const exports = computedAsync(() => loadExports(props.type, props.id));

const path = computed(() => decodeURIComponent(props.path));
const metadata = computed(() =>
  exports.value?.find((file) => file.path === path.value),
);
const displayComponent = computedAsync(() => getDisplayComponent(path.value));

// Show error if given filename is not found
watchImmediate([exports, metadata], () => {
  if (exports.value?.length && !metadata.value) showNotFoundPage();
});

const loadFile = memoize(() => loadResultFile(path.value).catch(showAlert), {
  getCacheKey: () => path.value,
});
</script>

<template>
  <h2>{{ path }}</h2>
  <table v-if="metadata" class="w-full my-2">
    <tbody>
      <tr>
        <th>{{ $t("fileSize") }}</th>
        <td>{{ filesize(metadata.size) }}</td>
      </tr>
      <tr>
        <th>{{ $t("created") }}</th>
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
    <PendingContent :on="`${id}/exports/${path}`">
      <TextFileBox
        v-if="metadata"
        :load="loadFile"
        :filename="metadata.name"
        :size="metadata.size"
        :language="getFilenameExtension(metadata.name)"
      />
    </PendingContent>
  </div>
</template>
