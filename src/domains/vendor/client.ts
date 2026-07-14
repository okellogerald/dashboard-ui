import type { Vendor } from "@temboplus/tembo-dashboard";
import { Vendor as VendorModel } from "@temboplus/tembo-dashboard";
import { api } from "@/shared/lib/api";

type VendorJson = ReturnType<Vendor["toJson"]>;

function reviveVendor(vendor: VendorJson) {
  const model = VendorModel.from(vendor);

  if (!model) {
    throw new Error("Invalid vendor data received.");
  }

  return model;
}

export const VendorClient = {
  async fetchVendorProfile() {
    const response = await api.get<VendorJson>("/api/vendor/me");

    return reviveVendor(response);
  },
};
