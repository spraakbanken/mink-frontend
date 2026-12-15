import { expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { createPinia } from "pinia";
import i18n from "@/i18n/i18n";
import HomeView from "@/home/HomeView.vue";
import router from "@/router/router";
import { injectionKeys } from "@/injection";

test("frontpage", async () => {
  const pinia = createPinia();

  const config = {
    backendUrl: "TEST",
    auth: {
      apiUrl: "TEST",
    },
  };
  const { getByText } = await render(HomeView, {
    global: {
      plugins: [i18n, router, pinia],
      provide: {
        [injectionKeys.config]: config,
      },
    },
  });

  await expect.element(getByText("Sign in")).toBeInTheDocument();
});
