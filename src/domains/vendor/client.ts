import type { Vendor } from "@temboplus/tembo-dashboard";
import { Vendor as VendorModel } from "@temboplus/tembo-dashboard";
import { api } from "@/shared/lib/api";

type VendorJson = ReturnType<Vendor["toJSON"]>;

function reviveVendor(vendor: VendorJson) {
  return VendorModel.fromJSON(vendor);
}

export const VendorClient = {
  async fetchVendorProfile() {
    const response = await api.get<VendorJson>("/api/vendor/me");

    return reviveVendor(response);
  },
};
