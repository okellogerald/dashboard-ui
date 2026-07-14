import {
  ACTION_SETTLEMENT_STATUS,
  CREATE_SETTLEMENT_STATUS,
  SETTLEMENT_ACTION,
} from "@temboplus/tembo-dashboard";

/**
 * User-facing messages for the body-level outcome statuses the settlement
 * API returns instead of HTTP errors. `SUCCESS` is handled by callers.
 */
const CREATE_STATUS_MESSAGES: Record<CREATE_SETTLEMENT_STATUS, string> = {
  [CREATE_SETTLEMENT_STATUS.SUCCESS]: "Settlement request created.",
  [CREATE_SETTLEMENT_STATUS.WALLET_NOT_FOUND]:
    "The selected wallet could not be found. Refresh and try again.",
  [CREATE_SETTLEMENT_STATUS.INITIATOR_NOT_AUTHORIZED]:
    "Your role does not permit initiating settlements.",
  [CREATE_SETTLEMENT_STATUS.MISSING_BANK_DETAILS]:
    "Your account has no settlement bank account configured. Contact support to set one up.",
  [CREATE_SETTLEMENT_STATUS.UNSUPPORTED_BANK_CODE]:
    "Your settlement bank is not eligible for settlements. Contact support.",
  [CREATE_SETTLEMENT_STATUS.FAILED]: "Settlement request failed. Please try again later.",
};

const ACTION_STATUS_MESSAGES: Record<ACTION_SETTLEMENT_STATUS, string> = {
  [ACTION_SETTLEMENT_STATUS.SUCCESS]: "Settlement updated.",
  [ACTION_SETTLEMENT_STATUS.SETTLEMENT_NOT_FOUND]:
    "This settlement no longer exists. Refresh and try again.",
  [ACTION_SETTLEMENT_STATUS.ACTIONER_NOT_AUTHORIZED]:
    "Your role does not permit approving or rejecting settlements.",
  [ACTION_SETTLEMENT_STATUS.SELF_ACTION_NOT_ALLOWED]:
    "You cannot approve or reject a settlement you initiated.",
  [ACTION_SETTLEMENT_STATUS.INVALID_STATE]:
    "This settlement is no longer pending and cannot be actioned.",
  [ACTION_SETTLEMENT_STATUS.FAILED]: "Settlement update failed. Please try again later.",
};

export function getCreateSettlementStatusMessage(status: CREATE_SETTLEMENT_STATUS) {
  return CREATE_STATUS_MESSAGES[status] ?? CREATE_STATUS_MESSAGES[CREATE_SETTLEMENT_STATUS.FAILED];
}

export function getActionSettlementStatusMessage(status: ACTION_SETTLEMENT_STATUS) {
  return ACTION_STATUS_MESSAGES[status] ?? ACTION_STATUS_MESSAGES[ACTION_SETTLEMENT_STATUS.FAILED];
}

export function getActionSuccessMessage(action: SETTLEMENT_ACTION) {
  return action === SETTLEMENT_ACTION.APPROVED ? "Settlement approved." : "Settlement rejected.";
}
