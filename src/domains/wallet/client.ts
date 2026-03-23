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

function escapeCsvValue(value: unknown) {
  const resolved =
    value instanceof Date
      ? value.toISOString()
      : value == null
        ? ""
        : String(value);

  if (resolved.includes(",") || resolved.includes("\"") || resolved.includes("\n")) {
    return `"${resolved.replace(/"/g, "\"\"")}"`;
  }

  return resolved;
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

export const WalletClient = {
  async fetchAllWallets() {
    const response = await api.get<WalletJson[]>("/api/wallets");

    return response.map(reviveWallet);
  },

  async fetchWalletInfo(walletId: string) {
    const response = await api.get<WalletJson>(`/api/wallets/${walletId}`);

    return reviveWallet(response);
  },

  async fetchWalletBalance(walletId: string) {
    const response = await api.get<WalletInfoJson>(
      `/api/wallets/${walletId}/balance`,
    );

    return reviveWalletInfo(response);
  },

  async fetchWalletStatement(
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
  },

  async downloadWalletStatement(
    walletId: string,
    range: WalletStatementRange,
  ) {
    const statement = await WalletClient.fetchWalletStatement(walletId, range);
    const csvLines = [
      [
        "system_date",
        "value_date",
        "reference",
        "narration",
        "direction",
        "amount",
        "balance",
        "account_no",
        "currency",
      ],
      ...statement.map((entry) => [
        entry.txnDate ?? "",
        entry.valueDate ?? "",
        entry.tranRefNo ?? "",
        entry.narration ?? "",
        entry.debitOrCredit,
        entry.getTransactionAmount()?.numericValue ?? 0,
        entry.balance.numericValue,
        entry.accountNo ?? walletId,
        entry.currency,
      ]),
    ]
      .map((row) => row.map(escapeCsvValue).join(","))
      .join("\n");

    triggerFileDownload(
      `wallet-statement-${walletId}-${range.startDate}-to-${range.endDate}.csv`,
      csvLines,
      "text/csv;charset=utf-8",
    );
  },
};
