<script setup lang="ts">
import useResourceIdParam from "@/resource/resourceIdParam.composable";
import ConfigCustomViewTemplate from "@/resource/ConfigCustomViewTemplate.vue";
import { useApi } from "@/api/useApi";
import { computedAsync } from "@vueuse/core";

const id = useResourceIdParam();
const api = useApi();

const schema = computedAsync(() => api.karpPipelineSchema());
</script>

<template>
  <ConfigCustomViewTemplate type="lexicon" :id :schema />
</template>
