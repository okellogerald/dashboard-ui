import type { ReportDownloadResult } from "@temboplus/reports-client";

export async function downloadReport(result: ReportDownloadResult) {
  const blob = await fetch(result.data).then((response) => response.blob());
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = result.filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}
