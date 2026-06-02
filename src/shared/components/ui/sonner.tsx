"use client";

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

function ToastIcon({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span
      className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full ${className}`}
    >
      {children}
    </span>
  );
}

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <ToastIcon className="bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
            <CircleCheckIcon className="size-3.5" />
          </ToastIcon>
        ),
        info: (
          <ToastIcon className="bg-primary/12 text-primary dark:bg-primary/20">
            <InfoIcon className="size-3.5" />
          </ToastIcon>
        ),
        warning: (
          <ToastIcon className="bg-amber-500/15 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
            <TriangleAlertIcon className="size-3.5" />
          </ToastIcon>
        ),
        error: (
          <ToastIcon className="bg-rose-500/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
            <OctagonXIcon className="size-3.5" />
          </ToastIcon>
        ),
        loading: (
          <ToastIcon className="bg-muted text-muted-foreground">
            <Loader2Icon className="size-3.5 animate-spin" />
          </ToastIcon>
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
