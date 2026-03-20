import { WalletRepository } from "@/lib/tembo-dashboard";
import { getApiBaseUrl } from "@/lib/env";
import type { WalletStatementRange } from "@/domains/wallet/types";

function createWalletRepository(token: string) {
  return new WalletRepository({
    root: getApiBaseUrl(),
    token,
  });
}

export async function fetchAllWallets(token: string) {
  return createWalletRepository(token).listWallets();
}

export async function fetchWalletInfo(token: string, walletId: string) {
  return createWalletRepository(token).getWalletInfo(walletId);
}

export async function fetchWalletBalance(token: string, walletId: string) {
  return createWalletRepository(token).getWalletBalance(walletId);
}

export async function fetchWalletStatement(
  token: string,
  walletId: string,
  range: WalletStatementRange,
) {
  return createWalletRepository(token).getWalletStatement({
    accountNo: walletId,
    endDate: range.endDate,
    startDate: range.startDate,
  });
}
