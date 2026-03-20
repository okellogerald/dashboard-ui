import type { MerchantProfile } from "@/domains/merchant/types";

export function getMerchantProfile(): MerchantProfile {
  return {
    id: "temboplus-merchant",
    name: process.env.TEMBO_MERCHANT_NAME ?? "TemboPlus Merchant",
    role: process.env.TEMBO_MERCHANT_ROLE ?? "Admin",
  };
}
