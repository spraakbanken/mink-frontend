import { describe, expect, test } from "vitest";
import TextFileBox from "./TextFileBox.vue";
import { render } from "vitest-browser-vue";
import i18n from "@/i18n/i18n.ts";
import { commands } from "vitest/browser";

declare module "vitest/browser" {
  interface BrowserCommands {
    clickDownload: (
      selector: string,
    ) => Promise<{ filename: string; content: string }>;
  }
}

describe("TextFileBox", () => {
  const renderTextFileBox = (props?: Record<string, unknown>) =>
    render(TextFileBox, {
      global: { plugins: [i18n] },
      props: {
        load: async () => "Hello world!",
        filename: "hello.txt",
        ...props,
      },
    });

  test("shows small file content", async () => {
    const { getByRole, getByText } = await renderTextFileBox();
    const downloadButton = getByRole("button", { name: "Download" });
    const loadButton = getByRole("button", { name: "Load" });

    await expect.element(getByText("Hello world!")).toBeInTheDocument();
    await expect.element(downloadButton).toBeEnabled();
    await expect.element(loadButton).not.toBeInTheDocument();
  });

  test("hides large file content until requested", async () => {
    const { getByRole, getByText } = await renderTextFileBox({ size: 1e6 });
    const loadButton = getByRole("button", { name: "Load" });

    await expect.element(getByText("Hello world!")).not.toBeInTheDocument();
    await expect.element(loadButton).toBeInTheDocument();

    await loadButton.click();
    await expect.element(getByText("Hello world!")).toBeInTheDocument();
    await expect.element(loadButton).not.toBeInTheDocument();
  });

  test("hides content if no-load", async () => {
    const { getByRole, getByText } = await renderTextFileBox({ noLoad: true });
    const downloadButton = getByRole("button", { name: "Download" });
    const loadButton = getByRole("button", { name: "Load" });

    await expect.element(getByText("Hello world!")).not.toBeInTheDocument();
    await expect.element(downloadButton).toBeInTheDocument();
    await expect.element(loadButton).not.toBeInTheDocument();
  });

  test("can download content", async () => {
    await renderTextFileBox({ noLoad: true });
    const result = await commands.clickDownload("button:nth-child(1)");
    expect(result.filename).toBe("hello.txt");
    expect(result.content).toBe("Hello world!");
  });
});
