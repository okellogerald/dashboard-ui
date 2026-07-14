import type { User as AuthUser } from "@temboplus/tembo-dashboard";
import { USER_ROLE } from "@temboplus/tembo-dashboard";

/**
 * UI-level role gating for settlement actions. The API enforces these
 * server-side (INITIATOR_NOT_AUTHORIZED / ACTIONER_NOT_AUTHORIZED); the UI
 * keeps buttons visible but disabled so users can see what exists.
 */
export function canInitiateSettlement(user: AuthUser | null | undefined) {
  return user?.role === USER_ROLE.INITIATOR || user?.role === USER_ROLE.ADMIN;
}

export function canActionSettlement(user: AuthUser | null | undefined) {
  return user?.role === USER_ROLE.APPROVER || user?.role === USER_ROLE.ADMIN;
}
