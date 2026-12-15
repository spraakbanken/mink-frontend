<script lang="ts" setup>
defineProps<{
  mode: string;
  lexicon: string;
  field: string;
  value: string;
}>();
</script>

<template>
  <a
    v-if="value"
    :href="`https://spraakbanken.gu.se/karp-red/?mode=${mode}&lexicon=${lexicon}&query=and(equals|${field}|%22${encodeURIComponent(value)}%22)`"
    target="_blank"
  >
    {{ value }}
  </a>
</template>
