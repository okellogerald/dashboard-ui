import { NextResponse } from "next/server";

import {
  ConfigService,
  FileFormat,
  ProjectType,
  ReportManager,
  ReportType,
} from "@/lib/frontend-core";
import { CollectionQuery } from "@/lib/tembo-dashboard";
import { withAuth } from "@/lib/auth";
import { getPdfMakerBaseUrl } from "@/lib/env";

type BuiltReportQuery = {
  build(): Record<string, string | number | boolean | undefined>;
};

export const GET = withAuth(async (session, request) => {
  try {
    const url = new URL(request.url);
    const query = (
      CollectionQuery.fromSearchParams(
        url.searchParams,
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
});
