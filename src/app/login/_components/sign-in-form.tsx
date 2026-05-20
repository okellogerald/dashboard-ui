"use client";

import * as React from "react";
import {
  Check,
  Copy,
  EyeIcon,
  EyeOff,
  LoaderCircle,
} from "lucide-react";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { loginSchema } from "@/domains/auth/types";
import type { LoginCredentials } from "@/domains/auth/types";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/components/ui/input-group";

type FieldErrors = Partial<Record<keyof LoginCredentials, string>>;

const SUPPORT_EMAIL = "support@temboplus.com";

export function SignInForm() {
  const router = useRouter();
  const loginAction = AuthQueries.useLogin();

  const [seePassword, setSeePassword] = React.useState(false);

  const toggleSeePassword = () => {
    setSeePassword((prev) => !prev);
  };

  const [values, setValues] = React.useState<LoginCredentials>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [supportEmailCopied, setSupportEmailCopied] = React.useState(false);

  React.useEffect(() => {
    if (!supportEmailCopied) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setSupportEmailCopied(false);
    }, 1500);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [supportEmailCopied]);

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

  async function handleCopySupportEmail() {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setSupportEmailCopied(true);
    } catch {
      setSupportEmailCopied(false);
    }
  }

  return (
    <Card className="w-full max-w-3xl gap-0 overflow-hidden bg-card py-0 shadow-sm">
      <div className="grid md:grid-cols-[minmax(0,6fr)_minmax(16rem,4fr)]">
        <div className="py-8 px-8">
          <CardContent className="pt-3">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <h5 className="text-lg font-medium">Log In</h5>
              <div className="space-y-2">
                <Label htmlFor="email">
                  <span className="text-destructive">*</span>
                  Email
                </Label>
                <Input
                  aria-invalid={Boolean(errors.email)}
                  autoComplete="email"
                  id="email"
                  size="sm"
                  inputMode="email"
                  onChange={(event) => updateValue("email", event.target.value)}
                  // placeholder="you@company.com"
                  type="email"
                  value={values.email}
                />
                {errors.email ? (
                  <p className="text-sm text-destructive">{errors.email}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">
                  <span className="text-destructive">*</span>
                  Password
                </Label>
                <InputGroup>
                  <InputGroupInput
                    aria-invalid={Boolean(errors.password)}
                    autoComplete="current-password"
                    id="password"
                    onChange={(event) =>
                      updateValue("password", event.target.value)
                    }
                    // placeholder="Enter your password"
                    type={seePassword ? "text" : "password"}
                    value={values.password}
                  />
                  <InputGroupAddon
                    align={"inline-end"}
                    onClick={toggleSeePassword}
                    className="cursor-pointer"
                  >
                    {seePassword ? (
                      <EyeIcon className="size-4" />
                    ) : (
                      <EyeOff className="size-4" />
                    )}
                  </InputGroupAddon>
                </InputGroup>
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
                ) : null}
                Sign in
              </Button>
            </form>
          </CardContent>
        </div>

        <aside className="flex flex-col justify-start items-start bg-surface p-4 gap-10 pt-10">
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-bold">Partners Dashboard</h1>
            <p className="text-sm leading-6 text-muted-foreground">
              Contact us for help with your credentials
            </p>
          </div>
          <div className="w-full space-y-2">
            <h3 className="text-sm font-medium text-on-surface-container">
              Support Email
            </h3>
            <div className="flex w-full items-center gap-2">
              <div className="min-w-0 flex-1 rounded-lg bg-white px-3 py-2 text-sm text-on-surface">
                <span className="block truncate">{SUPPORT_EMAIL}</span>
              </div>
              <Button
                aria-label="Copy support email"
                className="bg-background text-muted-foreground hover:bg-background/80 hover:text-foreground"
                onClick={handleCopySupportEmail}
                size="icon-sm"
                title="Copy support email"
                type="button"
                variant="ghost"
              >
                {supportEmailCopied ? (
                  <Check className="size-4 text-emerald-600" />
                ) : (
                  <Copy className="size-4" />
                )}
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </Card>
  );
}
