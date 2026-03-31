const KEYS = {
  defaultWalletId: "temboplus.default-wallet",
  sidebarCollapsed: "temboplus.sidebar.collapsed",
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
} as const;
