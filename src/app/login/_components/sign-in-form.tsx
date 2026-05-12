"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";
import Image from "next/image";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { loginSchema } from "@/domains/auth/types";
import type { LoginCredentials } from "@/domains/auth/types";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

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
    <div className="flex w-full flex-col items-center justify-center gap-y-12">
      <section className="w-full max-w-2xl space-y-4">
        <div className="flex direction-reverse items-center justify-center gap-3">
          <Image
            alt="TemboPlus"
            className="dark:brightness-0 dark:invert"
            height={40}
            priority
            src="/logo-horiz.png"
            width={200}
          />
        </div>
      </section>

      <Card className="w-full max-w-2xl gap-0 bg-card py-0 shadow-sm">
        <div className="grid md:grid-cols-[minmax(0,7fr)_minmax(16rem,3fr)]">
          <div className="py-8 px-8">
            <CardContent className="pt-5">
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    aria-invalid={Boolean(errors.email)}
                    autoComplete="email"
                    id="email"
                    size="sm"
                    inputMode="email"
                    onChange={(event) =>
                      updateValue("email", event.target.value)
                    }
                    // placeholder="you@company.com"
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
                    size="sm"
                    onChange={(event) =>
                      updateValue("password", event.target.value)
                    }
                    // placeholder="Enter your password"
                    type="password"
                    value={values.password}
                  />
                  {errors.password ? (
                    <p className="text-sm text-destructive">
                      {errors.password}
                    </p>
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
                  ) : null}
                  Sign in
                </Button>
              </form>
            </CardContent>
          </div>

          <aside className="flex flex-col justify-start items-start bg-surface p-4 gap-10 pt-10">
            <div>
              <strong>Partners Dashboard</strong>
              <p className="text-sm leading-6 text-muted-foreground">
                Contact us if you need help with your credentials.
              </p>
            </div>
            <div>
              <h3>Support Email</h3>
              <p className="text-sm leading-6 text-muted-foreground">
                support@temboplus.com
              </p>
            </div>
          </aside>
        </div>
      </Card>
    </div>
  );
}
