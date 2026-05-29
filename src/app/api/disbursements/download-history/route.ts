import { NextResponse } from "next/server";

import {
  FileFormat,
  ProjectType,
  ReportType,
  reportManager,
} from "@temboplus/reports-client";
import { withAuth } from "@/domains/auth/session";
import { getPdfMakerBaseUrl } from "@/shared/lib/env";

export const GET = withAuth(async (session, request) => {
  try {
    const url = new URL(request.url);

    // The reports service uses the wallet to stamp the wallet currency on
    // the Excel column headers. It accepts either accountNo or walletId for
    // wallet resolution. The UI is expected to supply one; reject early if
    // neither is present so the user gets a clear error before we round-trip
    // to the backend.
    const hasWalletScope =
      url.searchParams.has("accountNo") || url.searchParams.has("walletId");
    if (!hasWalletScope) {
      return NextResponse.json(
        { message: "accountNo or walletId is required" },
        { status: 400 },
      );
    }

    const result = await reportManager
      .withBaseUrl(getPdfMakerBaseUrl())
      .fetchReport({
        fileFormat: FileFormat.EXCEL,
        projectType: ProjectType.DASHBOARD,
        query: url.searchParams,
        reportType: ReportType.DISBURSEMENT_HISTORY,
        token: session.token,
      });

    return NextResponse.json(result);
  } catch (error) {
    console.error(error)
    const message =
      error instanceof Error
        ? error.message
        : "Failed to download disbursement history.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
