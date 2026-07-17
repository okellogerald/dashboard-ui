import type { WalletStatementRange } from "@/domains/wallet/types";

export type UserTableLayout = {
  columnOrder: string[];
  columnPinning: {
    left: string[];
    right: string[];
  };
  columnSizing: Record<string, number>;
  columnVisibility: Record<string, boolean>;
  v: number;
};

const KEYS = {
  lastStatementWallet: "temboplus.statement.last-wallet",
  sidebarCollapsed: "temboplus.sidebar.collapsed",
  tableLayouts: "temboplus.table-layouts",
  walletStatementRanges: "temboplus.wallet-statement.ranges",
} as const;

const LEGACY_KEYS = {
  defaultWallet: "temboplus.default-wallet",
  defaultWalletTab: "temboplus.default-wallet-tab",
} as const;

let hasCleanedLegacyKeys = false;

function cleanupLegacyKeys(): void {
  if (hasCleanedLegacyKeys) {
    return;
  }

  try {
    window.localStorage.removeItem(LEGACY_KEYS.defaultWallet);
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

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isBooleanRecord(value: unknown): value is Record<string, boolean> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((item) => typeof item === "boolean")
  );
}

function isNumberRecord(value: unknown): value is Record<string, number> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((item) => typeof item === "number" && Number.isFinite(item))
  );
}

function isTableLayout(value: unknown): value is UserTableLayout {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const layout = value as Partial<UserTableLayout>;

  return (
    typeof layout.v === "number" &&
    Number.isInteger(layout.v) &&
    isStringArray(layout.columnOrder) &&
    isBooleanRecord(layout.columnVisibility) &&
    isNumberRecord(layout.columnSizing) &&
    typeof layout.columnPinning === "object" &&
    layout.columnPinning !== null &&
    isStringArray(layout.columnPinning.left) &&
    isStringArray(layout.columnPinning.right)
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

function readTableLayouts(): Record<string, UserTableLayout> {
  const raw = read(KEYS.tableLayouts);
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const result: Record<string, UserTableLayout> = {};
    for (const [tableId, value] of Object.entries(parsed ?? {})) {
      if (isTableLayout(value)) {
        result[tableId] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export const UserPreferences = {
  getSidebarCollapsed(): boolean {
    return read(KEYS.sidebarCollapsed) === "true";
  },

  setSidebarCollapsed(collapsed: boolean): void {
    write(KEYS.sidebarCollapsed, String(collapsed));
  },

  getLastStatementWallet(): string | null {
    return read(KEYS.lastStatementWallet);
  },

  setLastStatementWallet(accountNo: string | null): void {
    write(KEYS.lastStatementWallet, accountNo);
  },

  getWalletStatementRange(accountNo: string): WalletStatementRange | null {
    return readWalletStatementRanges()[accountNo] ?? null;
  },

  setWalletStatementRange(accountNo: string, range: WalletStatementRange): void {
    const map = readWalletStatementRanges();
    map[accountNo] = range;
    write(KEYS.walletStatementRanges, JSON.stringify(map));
  },

  clearWalletStatementRanges(): void {
    write(KEYS.walletStatementRanges, null);
  },

  getTableLayout(tableId: string): UserTableLayout | null {
    return readTableLayouts()[tableId] ?? null;
  },

  setTableLayout(tableId: string, layout: UserTableLayout): void {
    const map = readTableLayouts();
    map[tableId] = layout;
    write(KEYS.tableLayouts, JSON.stringify(map));
  },

  clearTableLayout(tableId: string): void {
    const map = readTableLayouts();
    delete map[tableId];
    write(KEYS.tableLayouts, Object.keys(map).length ? JSON.stringify(map) : null);
  },
} as const;
