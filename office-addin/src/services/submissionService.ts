import { ensureValidToken } from "../auth/sso";
import { EndpointMetadata, SubmitResult } from "../types/metadata";

export async function submitRows(
  metadata: EndpointMetadata,
  rows: Record<string, unknown>[]
): Promise<SubmitResult[]> {
  const token = await ensureValidToken();
  const response = await fetch("https://localhost:4000/api/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ endpointKey: metadata.endpointKey, rows })
  });

  if (!response.ok) {
    throw new Error(`Submit failed (${response.status})`);
  }

  return (await response.json()) as SubmitResult[];
}

export async function writeSubmissionResults(results: SubmitResult[]): Promise<void> {
  await Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getActiveWorksheet();
    const used = sheet.getUsedRange();
    used.load("columnCount");
    await context.sync();

    const startCol = used.columnCount;
    sheet.getCell(0, startCol).values = [["Status"]];
    sheet.getCell(0, startCol + 1).values = [["Message"]];
    sheet.getCell(0, startCol + 2).values = [["ERP Reference No"]];

    results.forEach((result) => {
      const row = result.rowNumber - 1;
      sheet.getCell(row, startCol).values = [[result.status]];
      sheet.getCell(row, startCol + 1).values = [[result.message]];
      sheet.getCell(row, startCol + 2).values = [[result.erpReferenceNo ?? ""]];
    });
  });
}
