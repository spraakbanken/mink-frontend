<script lang="ts" setup>
import type { SparvValue } from "./sparv";
import SparvValueDefaultDisplay from "./SparvValueDefaultDisplay.vue";
import SparvValueKarpDisplay from "./SparvValueKarpDisplay.vue";

const props = defineProps<{
  type: string;
  value: SparvValue;
}>();

const { main, parts, score } = props.value;

const makeKarpDisplay = (mode: string, lexicon: string, field: string) => ({
  component: SparvValueKarpDisplay,
  props: { mode, lexicon, field },
});

const display = (() => {
  if (props.type == "lex" || props.type == "complemgram")
    return makeKarpDisplay("saldom", "saldom", "lemgram");
  if (props.type == "sense")
    return makeKarpDisplay("saldom", "saldo", "senseID");
  if (props.type == "swefn")
    return makeKarpDisplay("swefn", "swefn", "swefnID");
  return { component: SparvValueDefaultDisplay, props: {} };
})();
</script>

<template>
  <div>
    <component
      v-if="!parts"
      :is="display.component"
      :="display.props"
      :value="main"
    />

    <template v-for="(part, i) in parts" :key="i">
      <template v-if="i > 0"> + </template>
      <component :is="display.component" :="display.props" :value="part" />
    </template>

    <template v-if="score">
      {{}}
      <span class="text-current/70 whitespace-nowrap">({{ score }})</span>
    </template>
  </div>
</template>
