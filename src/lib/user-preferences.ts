export type WalletTab = "balances" | "transactions";

const KEYS = {
  defaultWalletId: "temboplus.default-wallet",
  defaultWalletTab: "temboplus.default-wallet-tab",
  sidebarCollapsed: "temboplus.sidebar.collapsed",
} as const;

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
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

  getDefaultWalletTab(): WalletTab {
    const value = read(KEYS.defaultWalletTab);
    if (value === "balances" || value === "transactions") {
      return value;
    }
    return "transactions";
  },

  setDefaultWalletTab(tab: WalletTab): void {
    write(KEYS.defaultWalletTab, tab);
  },

  getSidebarCollapsed(): boolean {
    return read(KEYS.sidebarCollapsed) === "true";
  },

  setSidebarCollapsed(collapsed: boolean): void {
    write(KEYS.sidebarCollapsed, String(collapsed));
  },
} as const;
