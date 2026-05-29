import { NextResponse } from "next/server";

import {
  FileFormat,
  ProjectType,
  ReportType,
  reportManager,
} from "@temboplus/reports-client";
import { withAuth } from "@/domains/auth/session";
import { getPdfMakerBaseUrl } from "@/shared/lib/env";

export const POST = withAuth(async (session, request) => {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    // The reports service uses the wallet to stamp the wallet currency on
    // the Excel column headers. It accepts either accountNo or walletId for
    // wallet resolution. Reject early if neither is present.
    if (!body.accountNo && !body.walletId) {
      return NextResponse.json(
        { message: "accountNo or walletId is required" },
        { status: 400 },
      );
    }

    const result = await reportManager
      .withBaseUrl(getPdfMakerBaseUrl())
      .fetchReport({
        fileFormat: (body.fileFormat as FileFormat) ?? FileFormat.EXCEL,
        projectType: ProjectType.DASHBOARD,
        input: body,
        reportType: ReportType.DISBURSEMENT_HISTORY,
        token: session.token,
      });

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to download disbursement history.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
