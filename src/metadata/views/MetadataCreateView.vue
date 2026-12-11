<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useApi } from "@/api/useApi";
import useAlert from "@/alert/alert.composable";
import useSpin from "@/spin/spin.composable";
import PendingContent from "@/spin/PendingContent.vue";
import PageTitle from "@/components/PageTitle.vue";
import HelpBox from "@/components/HelpBox.vue";
import { useJwtStore } from "@/store/jwt.store";
import FormInput from "@/components/FormInput.vue";
import ActionButton from "@/components/ActionButton.vue";

const router = useRouter();
const api = useApi();
const { showAlert } = useAlert();
const { loadJwt } = useJwtStore();
const { spin } = useSpin();
const { t } = useI18n();

const publicId = ref("");
const publicIdInput = useTemplateRef("publicId");

function validatePublicId() {
  publicIdInput.value?.setCustomValidity("");
  if (publicIdInput.value?.validity.patternMismatch)
    publicIdInput.value?.setCustomValidity(
      t("metadata.public_id.error.format"),
    );
}

async function submit() {
  // TODO Validate msg $t('metadata.public_id.error.format')
  const id = await spin(
    api.createMetadata(publicId.value).catch(showAlert),
    "create",
  );
  if (!id) return;

  // Have the new corpus included in further API calls.
  await loadJwt(true);

  router.push(`/library/metadata/${id}`);
}
</script>

<template>
  <PageTitle>{{ $t("metadata.new") }}</PageTitle>
  <PendingContent on="create">
    <form class="grid gap-4" @submit.prevent="submit()">
      <HelpBox>{{ $t("metadata.help") }}</HelpBox>

      <FormInput
        :label="$t('public_id')"
        :help="$t('metadata.public_id.help')"
        required
      >
        <template #default="{ id }">
          <input
            :id
            ref="publicId"
            v-model="publicId"
            required
            pattern="[a-z0-9]+-[a-z0-9\-]*[a-z0-9]"
            class="w-72 font-mono"
            @input="validatePublicId()"
          />
        </template>
      </FormInput>

      <div class="my-4 flex justify-center">
        <ActionButton type="submit" class="button-primary">
          {{ $t("create") }}
        </ActionButton>
      </div>
    </form>
  </PendingContent>
</template>
