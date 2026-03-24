import { NextResponse } from "next/server";

import {
  ConfigService,
  FileFormat,
  ProjectType,
  ReportManager,
  ReportType,
} from "@/lib/frontend-core";
import { withAuth } from "@/lib/auth";
import { getPdfMakerBaseUrl } from "@/lib/env";

export const GET = withAuth(async (session, request) => {
  try {
    const url = new URL(request.url);
    const accountNo = url.searchParams.get("accountNo");
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");

    if (!accountNo || !startDate || !endDate) {
      return NextResponse.json(
        { message: "accountNo, startDate, and endDate are required." },
        { status: 400 },
      );
    }

    ConfigService.instance.initialize({
      pdfMakerBaseUrl: getPdfMakerBaseUrl(),
    });

    const result = await ReportManager.instance.fetchReport({
      fileFormat: FileFormat.EXCEL,
      projectType: ProjectType.DASHBOARD,
      query: { accountNo, startDate, endDate },
      reportType: ReportType.MERCHANT_WALLET_STATEMENT,
      token: session.token,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to download wallet statement.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
