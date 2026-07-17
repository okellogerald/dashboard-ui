"use client";

import { KeyRound, LoaderCircle } from "lucide-react";
import * as React from "react";
import { AuthQueries } from "@/domains/auth/queries";
import type { ResetPasswordCredentials } from "@/domains/auth/types";
import { resetPasswordSchema } from "@/domains/auth/types";
import { Button } from "@/shared/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

export type ChangePasswordResult = {
  changed: true;
};

export interface ChangePasswordLayoutProps {
  onCancel?: () => void;
  onComplete?: (result: ChangePasswordResult) => void;
}

type FieldErrors = Partial<Record<keyof ResetPasswordCredentials, string>>;

const INITIAL_VALUES: ResetPasswordCredentials = {
  confirmPassword: "",
  currentPassword: "",
  newPassword: "",
};

export function ChangePasswordLayout({ onCancel, onComplete }: ChangePasswordLayoutProps) {
  const resetPasswordAction = AuthQueries.useResetPassword();
  const [values, setValues] = React.useState<ResetPasswordCredentials>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FieldErrors>({});

  function updateValue(field: keyof ResetPasswordCredentials, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "newPassword" ? { confirmPassword: undefined } : {}),
    }));
  }

  function validateForm() {
    const result = resetPasswordSchema.safeParse(values);

    if (result.success) {
      setErrors({});
      return result.data;
    }

    const fieldErrors = result.error.flatten().fieldErrors;

    setErrors({
      confirmPassword: fieldErrors.confirmPassword?.[0],
      currentPassword: fieldErrors.currentPassword?.[0],
      newPassword: fieldErrors.newPassword?.[0],
    });

    return null;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = validateForm();

    if (!payload) {
      return;
    }

    resetPasswordAction.mutate(payload, {
      onSuccess: () => {
        onComplete?.({ changed: true });
      },
    });
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>Change password</DialogTitle>
        <DialogDescription>Update the password used for your TemboPlus account.</DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field data-invalid={Boolean(errors.currentPassword)}>
          <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
          <Input
            aria-invalid={Boolean(errors.currentPassword)}
            autoComplete="current-password"
            id="currentPassword"
            onChange={(event) => updateValue("currentPassword", event.target.value)}
            type="password"
            value={values.currentPassword}
          />
          <FieldError>{errors.currentPassword}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors.newPassword)}>
          <FieldLabel htmlFor="newPassword">New password</FieldLabel>
          <Input
            aria-invalid={Boolean(errors.newPassword)}
            autoComplete="new-password"
            id="newPassword"
            onChange={(event) => updateValue("newPassword", event.target.value)}
            type="password"
            value={values.newPassword}
          />
          <FieldError>{errors.newPassword}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors.confirmPassword)}>
          <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
          <Input
            aria-invalid={Boolean(errors.confirmPassword)}
            autoComplete="new-password"
            id="confirmPassword"
            onChange={(event) => updateValue("confirmPassword", event.target.value)}
            type="password"
            value={values.confirmPassword}
          />
          <FieldError>{errors.confirmPassword}</FieldError>
        </Field>
      </FieldGroup>

      <p className="text-sm text-muted-foreground">
        You will be signed out after your password is changed.
      </p>

      <DialogFooter>
        <Button
          disabled={resetPasswordAction.isPending}
          onClick={onCancel}
          type="button"
          variant="outline"
        >
          Cancel
        </Button>
        <Button disabled={resetPasswordAction.isPending} type="submit">
          {resetPasswordAction.isPending ? (
            <LoaderCircle className="animate-spin" data-icon="inline-start" />
          ) : (
            <KeyRound data-icon="inline-start" />
          )}
          Change password
        </Button>
      </DialogFooter>
    </form>
  );
}
