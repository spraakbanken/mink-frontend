import { describe, expect, test } from "vitest";
import TextFileBox from "./TextFileBox.vue";
import { render } from "vitest-browser-vue";
import i18n from "@/i18n/i18n.ts";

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
    const { getByRole } = await renderTextFileBox({ noLoad: true });
    await getByRole("button", { name: "Download" }).click();
    await expect
      .element(getByRole("link"))
      .toHaveAttribute("download", "hello.txt");
    // TODO Test that clicking the button actually downloads the file
  });
});
