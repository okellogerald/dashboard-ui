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
    const { accountNo, walletId, startDate, endDate, fileFormat } = body;

    if (!accountNo && !walletId) {
      return NextResponse.json(
        { message: "accountNo or walletId is required" },
        { status: 400 },
      );
    }

    if (!startDate || !endDate) {
      return NextResponse.json(
        { message: "startDate and endDate are required" },
        { status: 400 },
      );
    }

    const result = await reportManager
      .withBaseUrl(getPdfMakerBaseUrl())
      .fetchReport({
        fileFormat: (fileFormat as FileFormat) ?? FileFormat.EXCEL,
        projectType: ProjectType.DASHBOARD,
        input: body,
        reportType: ReportType.WALLET_STATEMENT,
        token: session.token,
      });

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to download wallet statement.";

    return NextResponse.json({ message }, { status: 502 });
  }
});
