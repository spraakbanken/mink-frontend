<script setup lang="ts">
import { ref } from "vue";
import HelpBox from "@/components/HelpBox.vue";
import PageTitle from "@/components/PageTitle.vue";
import PendingContent from "@/spin/PendingContent.vue";
import useSpin from "@/spin/spin.composable";
import useMessenger from "@/alert/alert.composable";
import { useCreateLexicon } from "@/lexicon/createLexicon.composable";
import NameInput from "@/resource/input/NameInput.vue";
import DescriptionInput from "@/resource/input/DescriptionInput.vue";
import ActionButton from "@/components/ActionButton.vue";

const { spin } = useSpin();
const { createLexicon } = useCreateLexicon();
const { showAlert } = useMessenger();

const name = ref("");
const description = ref("");

async function submit() {
  spin(createLexicon(name.value, description.value), "create").catch(showAlert);
}
</script>

<template>
  <PageTitle>{{ $t("lexicon.new") }}</PageTitle>
  <PendingContent on="create">
    <form class="grid gap-4" @submit.prevent="submit()">
      <HelpBox>
        {{ $t("lexicon.help") }}
        {{ $t("resource.create.help") }}
      </HelpBox>

      <NameInput v-model="name" />
      <DescriptionInput v-model="description" />

      <div class="my-4 flex justify-center">
        <ActionButton type="submit" class="button-primary">
          {{ $t("create") }}
        </ActionButton>
      </div>
    </form>
  </PendingContent>
</template>
