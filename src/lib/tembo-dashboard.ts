import * as runtime from "@temboplus/tembo-dashboard";

export type AuthRepository =
  import("@tembo-dashboard-types/modules/auth/auth.repository").AuthRepository;
export type AuthUser =
  import("@tembo-dashboard-types/modules/auth/user.model").User;
export type Collection =
  import("@tembo-dashboard-types/modules/collection/collection.model").Collection;
export type CollectionFilters =
  import("@tembo-dashboard-types/modules/collection/collection.types").CollectionFilters;
export type CollectionQuery =
  import("@tembo-dashboard-types/modules/collection/collection.query").CollectionQuery & {
    orderByDesc(field: string): CollectionQuery;
    paginate(page: number, limit: number): CollectionQuery;
    where(field: string, value: string): CollectionQuery;
    whereDateBetween(startDate?: string, endDate?: string): CollectionQuery;
    whereIn(field: string, values: string[]): CollectionQuery;
  };
export type Payout =
  import("@tembo-dashboard-types/modules/payout/payout.model").Payout;
export type PayoutFilters =
  import("@tembo-dashboard-types/modules/payout/payout.types").PayoutFilters;
export type PayoutQuery =
  import("@tembo-dashboard-types/modules/payout/payout.query").PayoutQuery & {
    orderByDesc(field: string): PayoutQuery;
    paginate(page: number, limit: number): PayoutQuery;
    where(field: string, value: string): PayoutQuery;
    whereDateBetween(startDate?: string, endDate?: string): PayoutQuery;
    whereIn(field: string, values: string[]): PayoutQuery;
  };
export type PaginationDTO =
  import("@tembo-dashboard-types/lib/api/common-schemas").PaginationDTO;
export type StatementEntry =
  import("@tembo-dashboard-types/lib/models/statement-entry.model").StatementEntry;
export type TransactionSummary =
  import("@tembo-dashboard-types/lib/models/transaction-summary.model").TransactionSummary;
export type Wallet =
  import("@tembo-dashboard-types/modules/wallet/wallet.model").Wallet;
export type WalletInfo =
  import("@tembo-dashboard-types/lib/models/wallet-info.model").WalletInfo;
export type WalletRepository =
  import("@tembo-dashboard-types/modules/wallet/wallet.repository").WalletRepository;

export const AuthRepository =
  runtime.AuthRepository as unknown as typeof import("@tembo-dashboard-types/modules/auth/auth.repository").AuthRepository;

export const AuthUserModel =
  runtime.User as unknown as typeof import("@tembo-dashboard-types/modules/auth/user.model").User;

export const COLLECTION_STATUS =
  runtime.COLLECTION_STATUS as typeof import("@tembo-dashboard-types/modules/collection/collection.types").COLLECTION_STATUS;

export const COLLECTION_CHANNEL =
  runtime.COLLECTION_CHANNEL as typeof import("@tembo-dashboard-types/modules/collection/collection.types").COLLECTION_CHANNEL;

export const CollectionQuery = runtime.CollectionQuery as unknown as {
  create(): CollectionQuery;
  from(
    input:
      | CollectionFilters
      | Record<string, string>
      | URLSearchParams
      | null
      | undefined,
  ): CollectionQuery;
  fromSearchParams(searchParams: URLSearchParams): CollectionQuery;
};

export const CollectionRepository =
  runtime.CollectionRepository as unknown as typeof import("@tembo-dashboard-types/modules/collection/collection.repository").CollectionRepository;

export const CollectionModel =
  runtime.Collection as unknown as typeof import("@tembo-dashboard-types/modules/collection/collection.model").Collection;

export const PAYOUT_STATUS =
  runtime.PAYOUT_STATUS as typeof import("@tembo-dashboard-types/modules/payout/payout.types").PAYOUT_STATUS;

export const MOBILE_PAYOUT_CHANNEL =
  runtime.MOBILE_PAYOUT_CHANNEL as typeof import("@tembo-dashboard-types/modules/payout/payout.types").MOBILE_PAYOUT_CHANNEL;

export const BANK_PAYOUT_CHANNEL =
  runtime.BANK_PAYOUT_CHANNEL as typeof import("@tembo-dashboard-types/modules/payout/payout.types").BANK_PAYOUT_CHANNEL;

export const PayoutQuery = runtime.PayoutQuery as unknown as {
  create(): PayoutQuery;
  from(
    input:
      | PayoutFilters
      | Record<string, string>
      | URLSearchParams
      | null
      | undefined,
  ): PayoutQuery;
  fromSearchParams(searchParams: URLSearchParams): PayoutQuery;
};

export const PayoutRepository =
  runtime.PayoutRepository as unknown as typeof import("@tembo-dashboard-types/modules/payout/payout.repository").PayoutRepository;

export const PayoutModel =
  runtime.Payout as unknown as typeof import("@tembo-dashboard-types/modules/payout/payout.model").Payout;

export const WalletRepository =
  runtime.WalletRepository as unknown as typeof import("@tembo-dashboard-types/modules/wallet/wallet.repository").WalletRepository;

export const WalletInfoModel =
  runtime.WalletInfo as unknown as typeof import("@tembo-dashboard-types/lib/models/wallet-info.model").WalletInfo;

export const WalletModel =
  runtime.Wallet as unknown as typeof import("@tembo-dashboard-types/modules/wallet/wallet.model").Wallet;

export const StatementEntryModel =
  runtime.StatementEntry as unknown as typeof import("@tembo-dashboard-types/lib/models/statement-entry.model").StatementEntry;

export const TransactionSummaryModel =
  runtime.TransactionSummary as unknown as typeof import("@tembo-dashboard-types/lib/models/transaction-summary.model").TransactionSummary;
