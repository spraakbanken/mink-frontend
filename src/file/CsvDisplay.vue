<script lang="ts" setup>
import { computedAsync } from "@vueuse/core";
import { compact } from "es-toolkit";

const props = defineProps<{
  loadContent: () => Promise<string | Blob | undefined>;
}>();

const table = computedAsync<string[][] | null>(async () => {
  try {
    const content = await props.loadContent();
    if (typeof content != "string") throw new TypeError("Not a text file");
    const lines = compact(content.split("\n"));
    return lines.map((line) => line.split("\t"));
  } catch (error) {
    console.error(error);
    return null;
  }
});

const isComment = (row: string[]): boolean => row[0].startsWith("#");
</script>

<template>
  <div class="overflow-auto" style="max-height: 80svh">
    <table v-if="table" class="border-separate border-spacing-0">
      <thead class="sticky top-0 bg-white dark:bg-zinc-900">
        <tr>
          <th
            v-for="col in table[0]"
            :key="col"
            class="p-1 border-b border-zinc-300 dark:border-zinc-700"
          >
            {{ col }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in table.slice(1)" :key="i">
          <td
            v-if="isComment(row)"
            :colspan="table[0].length"
            class="px-1 bg-zinc-50 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-current/80"
            :class="{ 'border-b': !isComment(table[i + 2]) }"
          >
            {{ row.join("\t") }}
          </td>
          <template v-else>
            <td
              v-for="(value, j) in row"
              :key="j"
              class="p-1 border-b border-zinc-300 dark:border-zinc-700"
            >
              {{ value }}
            </td>
          </template>
        </tr>
      </tbody>
    </table>

    <slot v-else name="error">
      <div class="italic">
        {{ $t("file.csv.parse_error") }}
      </div>
    </slot>
  </div>
</template>
