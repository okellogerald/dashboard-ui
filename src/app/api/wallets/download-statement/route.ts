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
    const accountNo = url.searchParams.get("accountNo");
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");
    const exportFormat = url.searchParams.get("exportFormat");
    const fileFormat = exportFormat === "csv" ? FileFormat.CSV : FileFormat.EXCEL;

    console.log("fileformat: ", fileFormat)
    console.log("is csv?: ", fileFormat === "csv")

    if (!accountNo || !startDate || !endDate) {
      return NextResponse.json(
        { message: "accountNo, startDate, and endDate are required." },
        { status: 400 },
      );
    }

    const result = await reportManager
      .withBaseUrl(getPdfMakerBaseUrl())
      .fetchReport({
        fileFormat: fileFormat,
        projectType: ProjectType.DASHBOARD,
        query: { accountNo, startDate, endDate, fileFormat },
        reportType: ReportType.WALLET_STATEMENT,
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
