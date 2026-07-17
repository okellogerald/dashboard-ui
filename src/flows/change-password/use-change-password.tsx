"use client";

import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Dialog, DialogContent, DialogTitle } from "@/shared/components/ui/dialog";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";
import type { ChangePasswordResult } from "./layout";

const ChangePasswordLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.ChangePasswordLayout })),
);

export type ChangePasswordController = {
  /** Resolves after the password changes, or `null` when the dialog is dismissed. */
  start: () => Promise<ChangePasswordResult | null>;
};

const changePasswordDialog = createImperativeDialog<undefined, ChangePasswordResult>();

const controller: ChangePasswordController = {
  start: () => changePasswordDialog.show(),
};

/** Mounts the change-password dialog once for the global imperative controller. */
export function ChangePasswordHost() {
  const state = changePasswordDialog.useState();

  return (
    <Dialog
      dismissible={false}
      onOpenChange={(open) => {
        if (!open) changePasswordDialog.dismiss();
      }}
      open={state.open}
    >
      <DialogContent className="bg-card sm:max-w-md" showCloseButton={false}>
        <React.Suspense
          fallback={
            <>
              <DialogTitle className="sr-only">Change password</DialogTitle>
              <FlowLoader />
            </>
          }
        >
          {state.open ? (
            <ChangePasswordLayout
              key={state.key}
              onCancel={changePasswordDialog.dismiss}
              onComplete={changePasswordDialog.complete}
            />
          ) : null}
        </React.Suspense>
      </DialogContent>
    </Dialog>
  );
}

/** Exposes the complete launch API for the change-password flow. */
export function useChangePassword(): ChangePasswordController {
  return controller;
}
