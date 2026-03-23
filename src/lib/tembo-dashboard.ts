export {
  // Repositories
  AuthRepository,
  CollectionRepository,
  PayoutRepository,
  WalletRepository,

  // Query builders
  CollectionQuery,
  PayoutQuery,

  // Enums / constants
  COLLECTION_CHANNEL,
  COLLECTION_STATUS,
  BANK_PAYOUT_CHANNEL,
  MOBILE_PAYOUT_CHANNEL,
  PAYOUT_STATUS,

  // Model classes — aliased to XxxModel to avoid collisions with type names
  User as AuthUserModel,
  Collection as CollectionModel,
  Payout as PayoutModel,
  Wallet as WalletModel,
  WalletInfo as WalletInfoModel,
  StatementEntry as StatementEntryModel,
  TransactionSummary as TransactionSummaryModel,
} from "@temboplus/tembo-dashboard";

export type {
  // Domain model types (instances)
  User as AuthUser,
  Collection,
  Payout,
  Wallet,
  WalletInfo,
  StatementEntry,
  TransactionSummary,

  // Filter / query param types
  CollectionFilters,
  PayoutFilters,

  // API response types
  PaginationDTO,
} from "@temboplus/tembo-dashboard";
 