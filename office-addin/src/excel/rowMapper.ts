import { EndpointMetadata } from "../types/metadata";

function setPath(target: Record<string, unknown>, path: string, value: unknown): void {
  const parts = path.split(".");
  let current: Record<string, unknown> = target;
  parts.forEach((part, index) => {
    if (index === parts.length - 1) {
      current[part] = value;
      return;
    }

    if (!current[part] || typeof current[part] !== "object") {
      current[part] = {};
    }
    current = current[part] as Record<string, unknown>;
  });
}

export async function mapWorksheetToPayload(metadata: EndpointMetadata): Promise<Record<string, unknown>[]> {
  return Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getActiveWorksheet();
    const used = sheet.getUsedRange();
    used.load("values,rowCount");
    await context.sync();

    const rows: Record<string, unknown>[] = [];
    for (let r = 1; r < used.rowCount; r += 1) {
      const payloadRow: Record<string, unknown> = {};
      metadata.fields.forEach((field, index) => {
        setPath(payloadRow, field.targetPath, used.values[r][index]);
      });
      rows.push(payloadRow);
    }

    return rows;
  });
}
