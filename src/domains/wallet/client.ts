import { api } from "@/lib/api";
import {
  StatementEntryModel,
  WalletInfoModel,
  WalletModel,
} from "@/lib/tembo-dashboard";
import type {
  StatementEntry,
  Wallet,
  WalletInfo,
} from "@/lib/tembo-dashboard";
import type { WalletStatementRange } from "@/domains/wallet/types";

type WalletJson = ReturnType<Wallet["toJSON"]>;
type WalletInfoJson = ReturnType<WalletInfo["toJSON"]>;
type StatementEntryJson = ReturnType<StatementEntry["toJSON"]>;

function reviveWallet(wallet: WalletJson) {
  const model = WalletModel.fromJSON(wallet);

  if (!model) {
    throw new Error("Invalid wallet data received.");
  }

  return model;
}

function reviveWalletInfo(walletInfo: WalletInfoJson) {
  const model = WalletInfoModel.fromJSON(walletInfo);

  if (!model) {
    throw new Error("Invalid wallet balance data received.");
  }

  return model;
}

export async function fetchAllWallets() {
  const response = await api.get<WalletJson[]>("/api/wallets");

  return response.map(reviveWallet);
}

export async function fetchWalletInfo(walletId: string) {
  const response = await api.get<WalletJson>(`/api/wallets/${walletId}`);

  return reviveWallet(response);
}

export async function fetchWalletBalance(walletId: string) {
  const response = await api.get<WalletInfoJson>(
    `/api/wallets/${walletId}/balance`,
  );

  return reviveWalletInfo(response);
}

export async function fetchWalletStatement(
  walletId: string,
  range: WalletStatementRange,
) {
  const params = new URLSearchParams({
    endDate: range.endDate,
    startDate: range.startDate,
  });

  const response = await api.get<StatementEntryJson[]>(
    `/api/wallets/${walletId}/statement?${params.toString()}`,
  );

  return StatementEntryModel.createManyFromJson(response);
}
