"use client";

import { useActionState } from "react";
import { Alert, TextField } from "@twinlease/ui";
import { signInAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";

export function LoginForm({ next, notice }: { next?: string | undefined; notice?: string | undefined }) {
  const [state, action] = useActionState(signInAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-2" noValidate>
      {state?.error ? (
        <Alert tone="danger" title={state.error} />
      ) : notice ? (
        <Alert tone="warning" title={notice} />
      ) : null}
      <input type="hidden" name="next" value={next ?? ""} />
      <TextField label="Work email" name="email" type="email" autoComplete="email" required />
      <TextField label="Password" name="password" type="password" autoComplete="current-password" required />
      <SubmitButton size="lg">Sign in</SubmitButton>
    </form>
  );
}
