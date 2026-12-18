import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import i18n from "@/i18n/i18n.ts";
import router from "@/router/router.ts";
import { injectionKeys } from "@/injection.ts";
import { useJwtStore } from "@/store/jwt.store.ts";
import type { Payload } from "@/api/sbauth.ts";
import AppHeader from "./AppHeader.vue";
import { createPinia } from "pinia";

describe("AppHeader", () => {
  const config = {
    backendUrl: "TEST",
    auth: { apiUrl: "TEST" },
  };

  test.each([
    ["off", 0],
    ["on", 1],
  ])("lab banner in lab mode %s", async (_, isLab) => {
    const pinia = createPinia();
    vi.stubEnv("VITE_LAB", String(isLab));
    const { getByText } = await render(AppHeader, {
      global: {
        plugins: [i18n, router, pinia],
        provide: {
          [injectionKeys.config]: config,
        },
      },
    });
    if (isLab) await expect.element(getByText("Mink Lab.")).toBeInTheDocument();
    else await expect.element(getByText("Mink Lab.")).not.toBeInTheDocument();
  });

  test("shows login link or user's name", async () => {
    const pinia = createPinia();
    const { getByText } = await render(AppHeader, {
      global: {
        plugins: [i18n, router, pinia],
        provide: {
          [injectionKeys.config]: config,
        },
      },
    });
    await expect.element(getByText("Sign in")).toBeInTheDocument();

    const jwtStore = useJwtStore();

    jwtStore.payload = { sub: "alice" } as Payload;
    await expect.element(getByText("Sign in")).not.toBeInTheDocument();
    await expect.element(getByText("alice")).toBeInTheDocument();

    // Prefer email over sub
    jwtStore.payload.email = "alice@example.com";
    await expect.element(getByText("alice@example.com")).toBeInTheDocument();

    // Prefer name over email
    jwtStore.payload.name = "Alice";
    await expect.element(getByText("Alice")).toBeInTheDocument();
  });
});
