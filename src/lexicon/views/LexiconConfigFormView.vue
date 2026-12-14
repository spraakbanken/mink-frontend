<script lang="ts" setup>
import { onMounted, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { PhArrowDown, PhArrowUp, PhPlus, PhTrash } from "@phosphor-icons/vue";
import {
  createField,
  emptyConfig,
  LEXICON_FIELD_TYPES,
  makeConfig,
  type LexiconConfigOptions,
} from "../lexiconConfig";
import { useLexicon } from "../lexicon.composable";
import ActionButton from "@/components/ActionButton.vue";
import useResourceIdParam from "@/resource/resourceIdParam.composable";
import PendingContent from "@/spin/PendingContent.vue";
import { useConfigStore } from "@/store/config.store";
import { useUserStore } from "@/store/user.store";
import TerminalOutput from "@/components/TerminalOutput.vue";
import useMessenger from "@/alert/alert.composable";
import TabsBar from "@/components/TabsBar.vue";
import LayoutBox from "@/components/LayoutBox.vue";
import { useAppConfig } from "@/app/useAppConfig";
import useLocale from "@/i18n/locale.composable";
import NameInput from "@/resource/input/NameInput.vue";
import DescriptionInput from "@/resource/input/DescriptionInput.vue";
import type { ByLang } from "@/util";
import FormInput from "@/components/FormInput.vue";

type TabKey = "metadata" | "fields";

type Form = {
  name: ByLang;
  description: ByLang;
  fields: LexiconConfigOptions["fields"];
  entryWord: {
    id: string;
    description: ByLang;
  };
};

const id = useResourceIdParam();
const { minkUrl } = useAppConfig();
const { loadConfigOptions } = useLexicon(id);
const { uploadConfig } = useConfigStore();
const { canWrite } = useUserStore();
const { pushAlert, showAlert } = useMessenger();
const { t } = useI18n();
const { locale3, createByLang } = useLocale();

const tabSelected = ref<TabKey>("metadata");

/** Original values from the current config, or defaults if loading/parsing failed */
const original = ref<LexiconConfigOptions>();

/** Model of form values being edited */
const model = reactive<Form>(getFormModel(emptyConfig()));

onMounted(async () => {
  // Load and parse existing config
  original.value = await loadConfigOptions().catch((error) => {
    showAlert(t("resource.config.parse.error"));
    console.error(`Error parsing config for "${id}":`, error);
    return emptyConfig();
  });

  // Populate form model
  if (original.value) {
    Object.assign(model, getFormModel(original.value));
  }
});

function getFormModel(config: LexiconConfigOptions): Form {
  const entryField = config.fields.find(
    (f) => f.name == config.entryWord.field,
  );

  return {
    name: config.name || {},
    description: config.description || {},
    fields: config.fields || [createField()],
    entryWord: {
      id: entryField?._id || "",
      description: config.entryWord.description || createByLang(""),
    },
  };
}

function moveUp(field: LexiconConfigOptions["fields"][0]) {
  const index = model.fields.indexOf(field);
  if (index > 0) {
    model.fields.splice(index, 1);
    model.fields.splice(index - 1, 0, field);
  }
}

function moveDown(field: LexiconConfigOptions["fields"][0]) {
  const index = model.fields.indexOf(field);
  if (index < model.fields.length - 1) {
    model.fields.splice(index, 1);
    model.fields.splice(index + 1, 0, field);
  }
}

async function submit() {
  const entryField = model.fields.find((f) => f._id == model.entryWord.id);

  const config = {
    name: model.name,
    description: model.description,
    fields: model.fields,
    entryWord: {
      field: entryField?.name || "",
      description: model.entryWord.description,
    },
  };

  try {
    const yaml = makeConfig(id, config, minkUrl);
    await uploadConfig("lexicon", id, yaml);
    pushAlert(t("config.saved"), "success");
  } catch (e) {
    showAlert(e);
  }
}
</script>

<template>
  <PendingContent :on="`${id}/config`">
    <TabsBar
      :tabs="[
        { key: 'metadata', label: $t('config.metadata') },
        { key: 'fields', label: $t('lexicon.config.field_settings') },
      ]"
      v-model="tabSelected"
      use-hash
    />

    <form @submit.prevent="submit()">
      <LayoutBox
        :aria-label="$t('metadata')"
        v-show="tabSelected == 'metadata'"
      >
        <!-- Use current UI language, so if it's "swe", show input for `name.swe` etc -->
        <NameInput v-model="model.name[locale3]" />
        <DescriptionInput v-model="model.description[locale3]" />

        <FormInput
          :label="$t('identifier')"
          :help="$t('metadata.identifier.help')"
          no-labelable
        >
          <TerminalOutput>{{ id }}</TerminalOutput>
        </FormInput>
      </LayoutBox>

      <LayoutBox
        :aria-label="$t('lexicon.config.field_settings')"
        v-show="tabSelected == 'fields'"
        class="grid gap-4"
      >
        <ol class="grid gap-4">
          <li
            v-for="(field, i) in model.fields"
            :key="field._id"
            class="flex flex-wrap gap-4 items-baseline border-zinc-300 dark:border-zinc-700"
          >
            <span class="text-xl self-center">{{ i + 1 }}</span>

            <!-- Field name -->
            <FormInput :label="$t('lexicon.config.field.name')" required>
              <template #default="{ id }">
                <input
                  :id
                  v-model="field.name"
                  required
                  pattern="[^<>\s]+"
                  input-class="font-mono"
                />
              </template>
            </FormInput>

            <!-- Field label -->
            <FormInput :label="$t('lexicon.config.field.label')">
              <template #default="{ id }">
                <input :id v-model="field.label[locale3]" />
              </template>
            </FormInput>

            <!-- Field type -->
            <FormInput :label="$t('lexicon.config.field.type')">
              <template #default="{ id }">
                <select :id v-model="field.type">
                  <option
                    v-for="value in LEXICON_FIELD_TYPES"
                    :key="value"
                    :value
                  >
                    {{ $t(`lexicon.config.field.type.${value}`) }}
                  </option>
                </select>
              </template>
            </FormInput>

            <FormInput
              :label="$t('lexicon.config.field.collection')"
              class="items-center!"
            >
              <template #default="{ id }">
                <input :id type="checkbox" v-model="field.collection" />
              </template>
            </FormInput>

            <FormInput
              :label="$t('lexicon.config.field.required')"
              class="items-center!"
            >
              <template #default="{ id }">
                <input :id type="checkbox" v-model="field.required" />
              </template>
            </FormInput>

            <div class="ms-auto self-center flex items-center gap-2">
              <ActionButton
                @click="moveUp(field)"
                class="text-start"
                :disabled="i == 0"
                :title="$t('list.up')"
              >
                <PhArrowUp weight="bold" class="inline" />
              </ActionButton>
              <ActionButton
                @click="moveDown(field)"
                class="text-start"
                :disabled="i == model.fields.length - 1"
                :title="$t('list.down')"
              >
                <PhArrowDown weight="bold" class="inline" />
              </ActionButton>
              <ActionButton
                @click="model.fields.splice(i, 1)"
                class="button-danger"
                :title="$t('list.remove')"
              >
                <PhTrash weight="fill" class="inline" />
              </ActionButton>
            </div>
          </li>

          <li>
            <ActionButton @click="model.fields.push(createField())">
              <PhPlus weight="bold" class="inline mb-0.5 mr-1" />
              {{ $t("list.add") }}
            </ActionButton>
          </li>
        </ol>

        <!-- Use local IDs to track options, not names, as they can be changed above -->
        <FormInput
          :label="$t('lexicon.config.entry_word.field')"
          :help="$t('lexicon.config.entry_word.field.help')"
          required
        >
          <template #default="{ id }">
            <select
              :id
              v-model="model.entryWord.id"
              required
              class="w-72 font-mono"
            >
              <option
                v-for="field in model.fields"
                :key="field._id"
                :value="field._id"
              >
                {{ field.name }}
              </option>
            </select>
          </template>
        </FormInput>

        <FormInput
          :label="$t('lexicon.config.entry_word.description')"
          :help="$t('lexicon.config.entry_word.description.help')"
        >
          <template #default="{ id }">
            <textarea
              :id
              v-model="model.entryWord.description[locale3]"
              class="w-full"
            />
          </template>
        </FormInput>
      </LayoutBox>

      <div class="flex justify-center mt-4 mb-2">
        <ActionButton
          type="submit"
          :disabled="!canWrite('lexicon', id)"
          class="button-primary"
        >
          {{ $t("save") }}
        </ActionButton>
      </div>
    </form>
  </PendingContent>
</template>
