import { createWalletRepository } from "@/lib/tembo-dashboard-server";
import type { WalletStatementRange } from "@/domains/wallet/types";

export const WalletService = {
  async fetchAllWallets(token: string) {
    return createWalletRepository(token).listWallets();
  },

  async fetchWalletInfo(token: string, walletId: string) {
    return createWalletRepository(token).getWalletInfo(walletId);
  },

  async fetchWalletBalance(token: string, walletId: string) {
    return createWalletRepository(token).getWalletBalance(walletId);
  },

  async fetchWalletStatement(
    token: string,
    walletId: string,
    range: WalletStatementRange,
  ) {
    return createWalletRepository(token).getWalletStatement({
      accountNo: walletId,
      endDate: range.endDate,
      startDate: range.startDate,
    });
  },
};
