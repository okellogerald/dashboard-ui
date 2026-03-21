"use client";

import * as React from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import Image from "next/image";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { loginSchema } from "@/domains/auth/types";
import type { LoginCredentials } from "@/domains/auth/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FieldErrors = Partial<Record<keyof LoginCredentials, string>>;

export function SignInForm() {
  const router = useRouter();
  const loginAction = AuthQueries.useLogin();

  const [values, setValues] = React.useState<LoginCredentials>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = React.useState<FieldErrors>({});

  function updateValue(field: keyof LoginCredentials, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  }

  function validateForm() {
    const result = loginSchema.safeParse(values);

    if (result.success) {
      setErrors({});
      return result.data;
    }

    const fieldErrors = result.error.flatten().fieldErrors;

    setErrors({
      email: fieldErrors.email?.[0],
      password: fieldErrors.password?.[0],
    });

    return null;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = validateForm();

    if (!payload) {
      return;
    }

    loginAction.mutate(payload, {
      onSuccess: () => {
        startTransition(() => {
          router.replace("/wallets");
          router.refresh();
        });
      },
    });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center">
      <section className="max-w-lg space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-card ring-1 ring-border">
            <Image
              alt="TemboPlus"
              className="size-8 dark:brightness-0 dark:invert"
              height={32}
              priority
              src="/tembo-logo.svg"
              width={32}
            />
          </div>
          <span className="text-base font-semibold text-foreground">TemboPlus</span>
        </div>
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
            Merchant dashboard
          </h1>
          <p className="max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
            Sign in to review wallet balances, transaction activity, and
            downloadable reports from one workspace.
          </p>
        </div>
      </section>

      <Card className="border border-border bg-card shadow-sm">
        <CardHeader className="space-y-1 border-b border-border">
          <CardTitle>Sign in</CardTitle>
          <CardDescription>
            Use your TemboPlus merchant credentials to continue.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                aria-invalid={Boolean(errors.email)}
                autoComplete="email"
                id="email"
                inputMode="email"
                onChange={(event) => updateValue("email", event.target.value)}
                placeholder="merchant@temboplus.com"
                type="email"
                value={values.email}
              />
              {errors.email ? (
                <p className="text-sm text-destructive">{errors.email}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                aria-invalid={Boolean(errors.password)}
                autoComplete="current-password"
                id="password"
                onChange={(event) => updateValue("password", event.target.value)}
                placeholder="Enter your password"
                type="password"
                value={values.password}
              />
              {errors.password ? (
                <p className="text-sm text-destructive">{errors.password}</p>
              ) : null}
            </div>

            <Button
              className="w-full justify-center"
              disabled={loginAction.isPending}
              size="lg"
              type="submit"
            >
              {loginAction.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <ArrowRight className="size-4" />
              )}
              Continue
            </Button>
          </form>
        </CardContent>

        <CardFooter className="items-start border-t border-border bg-muted/35">
          <p className="text-sm leading-6 text-muted-foreground">
            Access is restricted to approved merchant accounts. Contact TemboPlus
            support if you need help with your credentials.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
