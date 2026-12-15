"use client";

import { useActionState } from "react";
import { Alert, TextField } from "@twinlease/ui";
import { signUpAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";

export function SignupForm() {
  const [state, action] = useActionState(signUpAction, undefined);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-2" noValidate>
      {state?.error ? <Alert tone="danger" title={state.error} /> : null}
      <TextField label="Your name" name="name" autoComplete="name" required error={fe.name} />
      <TextField
        label="Work email"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={fe.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 12 characters."
        required
        error={fe.password}
      />
      <TextField
        label="Company name"
        name="organizationName"
        autoComplete="organization"
        required
        error={fe.organizationName}
      />
      <SubmitButton size="lg">Create account</SubmitButton>
    </form>
  );
}
