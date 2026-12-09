import type { ComponentProps } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function TextField({ label, error, ...input }: { label: string; error?: string } & ComponentProps<"input">) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={input.id}>{label}</FieldLabel>
      <Input aria-invalid={!!error} {...input} />
      <FieldError>{error}</FieldError>
    </Field>
  );
}
