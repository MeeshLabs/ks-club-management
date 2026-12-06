<script setup lang="ts">
import { computed } from "vue";
import { TextInput as FoundationTextInput } from "@meeshlabs/foundation";

const props = withDefaults(
  defineProps<{
    label: string;
    type?: string;
    placeholder?: string;
    hint?: string;
    errorMessage?: string;
    autocomplete?: string;
    required?: boolean;
    optional?: boolean;
    disabled?: boolean;
    readonly?: boolean;
  }>(),
  {
    type: "text",
    placeholder: "",
    hint: "",
    errorMessage: "",
    required: false,
    optional: false,
    disabled: false,
    readonly: false,
  },
);

const model = defineModel<string>({ default: "" });

const inputType = computed<"text" | "number" | "email" | "password">(() => {
  if (props.type === "number" || props.type === "email" || props.type === "password") {
    return props.type;
  }
  return "text";
});
</script>

<template>
  <FoundationTextInput
    v-model="model"
    :label="label"
    :type="inputType"
    :placeholder="placeholder"
    :hint="hint"
    :error-message="errorMessage"
    :required="required"
    :optional="optional"
    :disabled="disabled"
    :readonly="readonly"
  />
</template>
