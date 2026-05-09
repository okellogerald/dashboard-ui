import { NextResponse } from "next/server";

import {
  FileFormat,
  ProjectType,
  ReportType,
  reportManager,
} from "@temboplus/reports-client";
import { CollectionQuery } from "@temboplus/tembo-dashboard";
import { withAuth } from "@/domains/auth/session";
import { getPdfMakerBaseUrl } from "@/shared/lib/env";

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

    const result = await reportManager
      .withBaseUrl(getPdfMakerBaseUrl())
      .fetchReport({
        fileFormat: FileFormat.EXCEL,
        projectType: ProjectType.DASHBOARD,
        query,
        reportType: ReportType.COLLECTION_WALLET_TRANSACTION_HISTORY,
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
