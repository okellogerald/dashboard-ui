import { getApiBaseUrl } from "@/shared/lib/env";
import { WalletRepository } from "@temboplus/tembo-dashboard";
import type { WalletStatementRange } from "@/domains/wallet/types";

const repo = (token: string) =>
  new WalletRepository({ root: getApiBaseUrl(), token });

export const WalletService = {
  async fetchAllWallets(token: string) {
    return repo(token).listWallets();
  },

  async fetchWalletInfo(token: string, accountNo: string) {
    return repo(token).getWalletInfo(accountNo);
  },

  async fetchWalletBalance(token: string, accountNo: string) {
    return repo(token).getWalletBalance(accountNo);
  },

  async fetchWalletStatement(
    token: string,
    accountNo: string,
    range: WalletStatementRange,
  ) {
    return repo(token).getWalletStatement({
      accountNo,
      endDate: range.endDate,
      startDate: range.startDate,
    });
  },
};
