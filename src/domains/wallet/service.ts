import { getApiBaseUrl } from "@/lib/env";
import { WalletRepository } from "@/lib/tembo-dashboard";
import type { WalletStatementRange } from "@/domains/wallet/types";

const repo = (token: string) =>
  new WalletRepository({ root: getApiBaseUrl(), token });

export const WalletService = {
  async fetchAllWallets(token: string) {
    return repo(token).listWallets();
  },

  async fetchWalletInfo(token: string, walletId: string) {
    return repo(token).getWalletInfo(walletId);
  },

  async fetchWalletBalance(token: string, walletId: string) {
    return repo(token).getWalletBalance(walletId);
  },

  async fetchWalletStatement(
    token: string,
    walletId: string,
    range: WalletStatementRange,
  ) {
    return repo(token).getWalletStatement({
      accountNo: walletId,
      endDate: range.endDate,
      startDate: range.startDate,
    });
  },
};
