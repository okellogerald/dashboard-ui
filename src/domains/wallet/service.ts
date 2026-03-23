import { getApiBaseUrl } from "@/lib/env";
import { WalletRepository } from "@/lib/tembo-dashboard";
import type { WalletStatementRange } from "@/domains/wallet/types";

export const WalletService = {
  async fetchAllWallets(token: string) {
    return new WalletRepository({ root: getApiBaseUrl(), token }).listWallets();
  },

  async fetchWalletInfo(token: string, walletId: string) {
    return new WalletRepository({ root: getApiBaseUrl(), token }).getWalletInfo(walletId);
  },

  async fetchWalletBalance(token: string, walletId: string) {
    return new WalletRepository({ root: getApiBaseUrl(), token }).getWalletBalance(walletId);
  },

  async fetchWalletStatement(
    token: string,
    walletId: string,
    range: WalletStatementRange,
  ) {
    return new WalletRepository({ root: getApiBaseUrl(), token }).getWalletStatement({
      accountNo: walletId,
      endDate: range.endDate,
      startDate: range.startDate,
    });
  },
};
