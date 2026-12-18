import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import i18n from "@/i18n/i18n.ts";
import router from "@/router/router.ts";
import FileUpload from "./FileUpload.vue";
import { userEvent } from "vitest/browser";
import type { ProgressHandler } from "@/api/api.types.ts";
import type { AxiosProgressEvent } from "axios";

describe("FileUpload", () => {
  const renderFileUpload = <T extends Record<string, unknown>>(props?: T) =>
    render(FileUpload, {
      global: { plugins: [i18n, router] },
      props: {
        fileHandler: async () => {},
        ...props,
      },
    });

  const getFileInput = (baseElement: HTMLElement) =>
    baseElement.querySelector('input[type="file"]') as HTMLInputElement;

  const file = new File(["Hello world!"], "hello.txt", {
    type: "text/plain",
  });

  test("skips empty accept prop", async () => {
    const { baseElement } = await renderFileUpload();
    await expect.element(baseElement).not.toMatchTextContent("File types");
    await expect
      .element(getFileInput(baseElement))
      .not.toHaveAttribute("accept");
  });

  test("formats the accept prop", async () => {
    const { getByText, baseElement } = await renderFileUpload({
      accept: ["txt", "csv"],
    });
    await expect.element(getByText("File types: txt, csv")).toBeInTheDocument();
    await expect
      .element(getFileInput(baseElement))
      .toHaveAttribute("accept", ".txt,.csv");
  });

  test("calls file handler on upload", async () => {
    const fileHandler = vi.fn();
    const { baseElement } = await renderFileUpload({ fileHandler });
    const fileInput = getFileInput(baseElement);
    await userEvent.upload(fileInput, file);
    expect(fileHandler).toHaveBeenCalledWith([file], expect.anything());
  });

  test("shows upload progress", async () => {
    async function fileHandler(files: File[], onProgress: ProgressHandler) {
      onProgress({ progress: 0.5 } as AxiosProgressEvent);
      // Wait shortly to allow checking for progress output
      await new Promise<void>((resolve) => setTimeout(resolve, 10));
    }

    const { baseElement } = await renderFileUpload({
      fileHandler,
      showProgress: true,
    });
    const fileInput = getFileInput(baseElement);
    await userEvent.upload(fileInput, file);
    await expect.element(baseElement).toMatchTextContent("50%");
    await expect.element(baseElement).not.toMatchTextContent("50%");
  });
});
