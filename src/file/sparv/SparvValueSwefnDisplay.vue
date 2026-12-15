<script lang="ts" setup>
defineProps<{
  value: string;
}>();
</script>

<template>
  <a
    v-if="value"
    :href="`https://spraakbanken.gu.se/karp-red/?mode=swefn&lexicon=swefn&query=and(equals|swefnID|%22${value}%22)`"
    target="_blank"
    >{{ value }}</a
  >
</template>
