"use client";

import * as React from "react";
import { KeyRound, LoaderCircle } from "lucide-react";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { resetPasswordSchema } from "@/domains/auth/types";
import type { ResetPasswordCredentials } from "@/domains/auth/types";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

type FieldErrors = Partial<Record<keyof ResetPasswordCredentials, string>>;

export function ResetPasswordForm() {
  const router = useRouter();
  const resetPasswordAction = AuthQueries.useResetPassword();

  const [values, setValues] = React.useState<ResetPasswordCredentials>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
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
      currentPassword: fieldErrors.currentPassword?.[0],
      newPassword: fieldErrors.newPassword?.[0],
      confirmPassword: fieldErrors.confirmPassword?.[0],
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
        startTransition(() => {
          router.replace("/login");
          router.refresh();
        });
      },
    });
  }

  return (
    <Card className="h-min w-full max-w-md border border-border bg-card shadow-sm">
      <CardHeader className="space-y-1 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <KeyRound className="size-4" />
          </div>
          <div>
            <CardTitle>Change password</CardTitle>
            <CardDescription>
              Update the password used for your TemboPlus account.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current password</Label>
            <Input
              aria-invalid={Boolean(errors.currentPassword)}
              autoComplete="current-password"
              id="currentPassword"
              onChange={(event) =>
                updateValue("currentPassword", event.target.value)
              }
              placeholder="Enter your current password"
              type="password"
              value={values.currentPassword}
            />
            {errors.currentPassword ? (
              <p className="text-sm text-destructive">
                {errors.currentPassword}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">New password</Label>
            <Input
              aria-invalid={Boolean(errors.newPassword)}
              autoComplete="new-password"
              id="newPassword"
              onChange={(event) =>
                updateValue("newPassword", event.target.value)
              }
              placeholder="Enter a new password"
              type="password"
              value={values.newPassword}
            />
            {errors.newPassword ? (
              <p className="text-sm text-destructive">{errors.newPassword}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input
              aria-invalid={Boolean(errors.confirmPassword)}
              autoComplete="new-password"
              id="confirmPassword"
              onChange={(event) =>
                updateValue("confirmPassword", event.target.value)
              }
              placeholder="Re-enter the new password"
              type="password"
              value={values.confirmPassword}
            />
            {errors.confirmPassword ? (
              <p className="text-sm text-destructive">
                {errors.confirmPassword}
              </p>
            ) : null}
          </div>

          <div>
            <Button
              className="w-full justify-center"
              disabled={resetPasswordAction.isPending}
              type="submit"
            >
              {resetPasswordAction.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              Change password
            </Button>
          </div>
        </form>
      </CardContent>

      <CardFooter className="items-start border-t border-border bg-muted/35">
        <p className="text-sm leading-6 text-muted-foreground">
          You will be signed out after your password is changed.
        </p>
      </CardFooter>
    </Card>
  );
}
