import {
  AuthRepository as BaseAuthRepository,
  CollectionRepository as BaseCollectionRepository,
  PayoutRepository as BasePayoutRepository,
  WalletRepository as BaseWalletRepository,
} from "@/lib/tembo-dashboard";
import {
  getAuthApiBaseUrl,
  getDataApiBaseUrl,
  getDataApiHeaders,
} from "@/lib/env";

type HeaderAwareRepository = {
  getClientWithHeaders(customHeaders?: Record<string, string>): unknown;
 };

function attachDataHeaders<T extends object>(repository: T) {
  const headerAwareRepository = repository as T & HeaderAwareRepository;

  Object.defineProperty(headerAwareRepository, "client", {
    configurable: true,
    get() {
      return headerAwareRepository.getClientWithHeaders(getDataApiHeaders());
    },
  });

  return headerAwareRepository;
}

export function createAuthRepository() {
  return new BaseAuthRepository({
    root: getAuthApiBaseUrl(),
  });
}

export function createCollectionRepository(token: string) {
  return new BaseCollectionRepository({
    root: getAuthApiBaseUrl(),
    token,
  });
}

export function createPayoutRepository(token: string) {
  return new BasePayoutRepository({
    root: getAuthApiBaseUrl(),
    token,
  });
}

export function createWalletRepository(token: string) {
  return attachDataHeaders(
    new BaseWalletRepository({
      root: getDataApiBaseUrl(),
      token,
    }),
  );
}
