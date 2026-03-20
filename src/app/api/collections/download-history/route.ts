import { NextRequest, NextResponse } from "next/server";

import {
  ConfigService,
  FileFormat,
  ProjectType,
  ReportManager,
  ReportType,
} from "@/lib/frontend-core";
import { CollectionQuery } from "@/lib/tembo-dashboard";
import { getDashboardSession } from "@/lib/auth";
import { getPdfMakerBaseUrl } from "@/lib/env";

type BuiltReportQuery = {
  build(): Record<string, string | number | boolean | undefined>;
};

export async function GET(request: NextRequest) {
  const session = await getDashboardSession(request);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const query = (
      CollectionQuery.fromSearchParams(
        request.nextUrl.searchParams,
      ) as unknown as BuiltReportQuery
    ).build();

    ConfigService.instance.initialize({
      pdfMakerBaseUrl: getPdfMakerBaseUrl(),
    });

    const result = await ReportManager.instance.fetchReport({
      fileFormat: FileFormat.EXCEL,
      projectType: ProjectType.DASHBOARD,
      query,
      reportType: ReportType.TRANSACTION_REVENUE_SUMMARY,
      token: session.token,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to download collection history.";

    return NextResponse.json({ message }, { status: 502 });
  }
}
