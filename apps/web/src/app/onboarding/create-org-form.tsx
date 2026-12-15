"use client";

import { useActionState } from "react";
import { TextField } from "@twinlease/ui";
import { createOrgAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";

export function CreateOrgForm() {
  const [state, action] = useActionState(createOrgAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-2" noValidate>
      <TextField
        label="Company name"
        name="organizationName"
        required
        error={state?.fieldErrors?.organizationName}
      />
      <SubmitButton size="lg">Create organization</SubmitButton>
    </form>
  );
}
