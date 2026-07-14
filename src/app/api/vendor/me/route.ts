import { NextResponse } from "next/server";
import { withAuth } from "@/domains/auth/session";
import { VendorService } from "@/domains/vendor/service";

export const GET = withAuth(async (session) => {
  try {
    const vendor = await VendorService.fetchVendorProfile(session.token);

    return NextResponse.json(vendor.toJson());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load vendor profile.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
