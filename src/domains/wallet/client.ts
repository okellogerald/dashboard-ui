import { api } from "@/shared/lib/api";
import { downloadReport } from "@/shared/lib/report-download";
import {
  StatementEntry as StatementEntryModel,
  WalletInfo as WalletInfoModel,
  Wallet as WalletModel,
} from "@temboplus/tembo-dashboard";
import type {
  StatementEntry,
  Wallet,
  WalletInfo,
} from "@temboplus/tembo-dashboard";
import type { ReportDownloadResult } from "@temboplus/reports-client";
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


export const WalletClient = {
  async fetchAllWallets() {
    const response = await api.get<WalletJson[]>("/api/wallets");

    return response.map(reviveWallet);
  },

  async fetchWalletInfo(accountNo: string) {
    const response = await api.get<WalletJson>(`/api/wallets/${accountNo}`);

    return reviveWallet(response);
  },

  async fetchWalletBalance(accountNo: string) {
    const response = await api.get<WalletInfoJson>(
      `/api/wallets/${accountNo}/balance`,
    );

    return reviveWalletInfo(response);
  },

  async fetchWalletStatement(
    accountNo: string,
    range: WalletStatementRange,
  ) {
    const params = new URLSearchParams({
      endDate: range.endDate,
      startDate: range.startDate,
    });

    const response = await api.get<StatementEntryJson[]>(
      `/api/wallets/${accountNo}/statement?${params.toString()}`,
    );

    return StatementEntryModel.createManyFromJson(response);
  },

  async downloadWalletStatement(
    accountNo: string,
    range: WalletStatementRange,
    exportFormat: "csv" | "excel",
    timezone: string,
  ) {
    const report = await api.post<ReportDownloadResult>(
      "/api/wallets/download-statement",
      {
        accountNo,
        startDate: range.startDate,
        endDate: range.endDate,
        fileFormat: exportFormat,
        timezone,
      },
    );

    await downloadReport(report);
  },
};
