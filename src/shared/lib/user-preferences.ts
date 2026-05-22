import type { WalletStatementRange } from "@/domains/wallet/types";

const KEYS = {
  defaultWalletId: "temboplus.default-wallet",
  sidebarCollapsed: "temboplus.sidebar.collapsed",
  walletStatementRanges: "temboplus.wallet-statement.ranges",
} as const;

const LEGACY_KEYS = {
  defaultWalletTab: "temboplus.default-wallet-tab",
} as const;

let hasCleanedLegacyKeys = false;

function cleanupLegacyKeys(): void {
  if (hasCleanedLegacyKeys) {
    return;
  }

  try {
    window.localStorage.removeItem(LEGACY_KEYS.defaultWalletTab);
    hasCleanedLegacyKeys = true;
  } catch {
    // localStorage unavailable
  }
}

function read(key: string): string | null {
  cleanupLegacyKeys();

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  cleanupLegacyKeys();

  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // localStorage unavailable
  }
}

function isWalletStatementRange(value: unknown): value is WalletStatementRange {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { startDate?: unknown }).startDate === "string" &&
    typeof (value as { endDate?: unknown }).endDate === "string"
  );
}

function readWalletStatementRanges(): Record<string, WalletStatementRange> {
  const raw = read(KEYS.walletStatementRanges);
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const result: Record<string, WalletStatementRange> = {};
    for (const [accountNo, value] of Object.entries(parsed ?? {})) {
      if (isWalletStatementRange(value)) {
        result[accountNo] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export const UserPreferences = {
  getDefaultWalletId(): string | null {
    return read(KEYS.defaultWalletId);
  },

  setDefaultWalletId(id: string | null): void {
    write(KEYS.defaultWalletId, id);
  },

  getSidebarCollapsed(): boolean {
    return read(KEYS.sidebarCollapsed) === "true";
  },

  setSidebarCollapsed(collapsed: boolean): void {
    write(KEYS.sidebarCollapsed, String(collapsed));
  },

  getWalletStatementRange(accountNo: string): WalletStatementRange | null {
    return readWalletStatementRanges()[accountNo] ?? null;
  },

  setWalletStatementRange(
    accountNo: string,
    range: WalletStatementRange,
  ): void {
    const map = readWalletStatementRanges();
    map[accountNo] = range;
    write(KEYS.walletStatementRanges, JSON.stringify(map));
  },

  clearWalletStatementRanges(): void {
    write(KEYS.walletStatementRanges, null);
  },
} as const;
