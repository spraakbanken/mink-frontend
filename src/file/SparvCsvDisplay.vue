<script lang="ts" setup>
import { computedAsync } from "@vueuse/core";
import { parseCsv, type CsvModel } from "./sparv/sparv";
import SparvValueDisplay from "./sparv/SparvValueDisplay.vue";
import { enarray } from "@/util";

const props = defineProps<{
  loadContent: () => Promise<string | Blob | undefined>;
}>();

const model = computedAsync<CsvModel | null>(async () => {
  try {
    const content = await props.loadContent();
    if (typeof content != "string") throw new TypeError("Not a text file");
    return parseCsv(content);
  } catch (error) {
    console.error(error);
    return null;
  }
});
</script>

<template>
  <div class="overflow-auto" style="max-height: 80svh">
    <table v-if="model" class="border-separate border-spacing-0">
      <thead class="sticky top-0 bg-white dark:bg-zinc-900">
        <tr>
          <th
            v-for="{ analysis, name } in model.header"
            :key="`${analysis}.${name}`"
            class="p-1 border-b border-zinc-300 dark:border-zinc-700"
          >
            {{ $t(`corpus.csv.attr.${name}`, name) }}
            <template v-if="analysis"> ({{ analysis }}) </template>
          </th>
        </tr>
      </thead>
      <tbody>
        <template v-for="(sentence, i) in model.sentences" :key="i">
          <tr v-if="sentence.structs.length">
            <td
              :colspan="model.header.length"
              class="border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-current/80"
            >
              <table class="w-full">
                <tbody>
                  <template
                    v-for="{ struct, attrs } in sentence.structs"
                    :key="struct"
                  >
                    <tr v-for="(attr, i) in attrs" :key="attr.name">
                      <th
                        v-if="i == 0"
                        scope="row"
                        :rowspan="attrs.length"
                        class="p-1 border-b border-zinc-300 dark:border-zinc-700"
                      >
                        {{ $t(`corpus.csv.struct.${struct}`, struct) }}
                      </th>
                      <th
                        scope="row"
                        class="p-1 border-b border-zinc-300 dark:border-zinc-700"
                      >
                        {{
                          $t(
                            `corpus.csv.struct.${struct}.${attr.name}`,
                            attr.name,
                          )
                        }}
                      </th>
                      <td
                        class="p-1 border-b border-zinc-300 dark:border-zinc-700"
                      >
                        <SparvValueDisplay
                          v-for="(value, i) in enarray(attr.value)"
                          :key="i"
                          :type="attr.name"
                          :value
                        />
                      </td>
                    </tr>
                  </template>
                </tbody>
              </table>
            </td>
          </tr>
          <tr v-for="(token, i) in sentence.tokens" :key="i">
            <td
              v-for="(values, j) in token"
              :key="j"
              class="p-1 border-b border-zinc-300 dark:border-zinc-700"
              :class="{
                'border-e bg-zinc-50 dark:bg-zinc-800': j == 0,
              }"
            >
              <SparvValueDisplay
                v-for="(value, k) in enarray(values)"
                :key="k"
                :type="model.header[j].name"
                :value
              />
            </td>
          </tr>
        </template>
      </tbody>
    </table>
    <slot v-else name="error">
      <div class="italic">
        {{ $t("file.csv.parse_error") }}
      </div>
    </slot>
  </div>
</template>
