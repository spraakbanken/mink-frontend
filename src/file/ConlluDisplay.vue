<script lang="ts" setup>
import CsvDisplay from "./CsvDisplay.vue";

const props = defineProps<{
  loadContent: () => Promise<string | Blob | undefined>;
}>();

async function loadConllu(): Promise<string | undefined> {
  const content = await props.loadContent();
  if (typeof content != "string") throw new TypeError("Not a text file");
  const header = "ID\tFORM\tLEMMA\tUPOS\tXPOS\tFEATS\tHEAD\tDEPREL\tDEPS\tMISC";
  return `${header}\n${content}`;
}
</script>

<template>
  <CsvDisplay :loadContent="loadConllu" />
</template>
