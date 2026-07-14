"use client";

import { useQuery } from "@tanstack/react-query";

import { VendorClient } from "@/domains/vendor/client";

export const vendorQueryKeys = {
  all: ["vendor"] as const,
  profile: () => [...vendorQueryKeys.all, "profile"] as const,
};

export const VendorQueries = {
  useFetchVendorProfile(options?: { enabled?: boolean }) {
    return useQuery({
      enabled: options?.enabled !== false,
      queryFn: VendorClient.fetchVendorProfile,
      queryKey: vendorQueryKeys.profile(),
      staleTime: 5 * 60_000,
    });
  },
};
