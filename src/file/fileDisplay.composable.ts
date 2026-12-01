import { useSparv } from "@/corpus/sparv.composable";
import { defineAsyncComponent, type Component } from "vue";

export function useFileDisplay() {
  const { findExportType } = useSparv();

  async function getDisplayComponent(
    filename: string,
  ): Promise<Component | undefined> {
    const type = findExportType(filename);

    // Sparv CSV export
    if (type == "csv_export:csv")
      return defineAsyncComponent(() => import("./SparvCsvDisplay.vue"));

    // Generic CSV
    if (filename.endsWith(".csv"))
      return defineAsyncComponent(() => import("./CsvDisplay.vue"));

    // CoNLL-U
    if (filename.endsWith(".conllu"))
      return defineAsyncComponent(() => import("./ConlluDisplay.vue"));
  }

  return {
    getDisplayComponent,
  };
}
