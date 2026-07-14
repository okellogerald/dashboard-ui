import { VendorRepository } from "@temboplus/tembo-dashboard";
import { getApiBaseUrl } from "@/shared/lib/env";

const repo = (token: string) => new VendorRepository({ root: getApiBaseUrl(), token });

export const VendorService = {
  async fetchVendorProfile(token: string) {
    return repo(token).getMe();
  },
};
