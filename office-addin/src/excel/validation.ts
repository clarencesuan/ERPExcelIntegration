import { EndpointMetadata, ValidationIssue } from "../types/metadata";

function isValidType(value: unknown, type: string): boolean {
  if (value === null || value === undefined || value === "") return true;
  switch (type) {
    case "number":
    case "integer":
      return !Number.isNaN(Number(value));
    case "boolean":
      return value === true || value === false || value === "true" || value === "false";
    case "date":
      return !Number.isNaN(Date.parse(String(value)));
    default:
      return typeof value === "string" || typeof value === "number";
  }
}

export async function validateWorksheet(metadata: EndpointMetadata): Promise<ValidationIssue[]> {
  return Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getActiveWorksheet();
    const used = sheet.getUsedRange();
    used.load("values,rowCount,columnCount");
    await context.sync();

    const issues: ValidationIssue[] = [];
    const duplicateSet = new Set<string>();

    for (let r = 1; r < used.rowCount; r += 1) {
      for (let c = 0; c < metadata.fields.length; c += 1) {
        const field = metadata.fields[c];
        const cellValue = used.values[r][c];

        if (field.required && (cellValue === null || cellValue === "" || cellValue === undefined)) {
          issues.push({ rowNumber: r + 1, columnName: field.name, message: "Required field missing" });
        }

        if (!isValidType(cellValue, field.type)) {
          issues.push({ rowNumber: r + 1, columnName: field.name, message: `Invalid type. Expected ${field.type}` });
        }

        if (field.maxLength && String(cellValue ?? "").length > field.maxLength) {
          issues.push({ rowNumber: r + 1, columnName: field.name, message: `Max length ${field.maxLength} exceeded` });
        }

        if (field.allowedValues && cellValue && !field.allowedValues.includes(String(cellValue))) {
          issues.push({ rowNumber: r + 1, columnName: field.name, message: "Value outside allowed list" });
        }
      }

      const duplicateComposite = metadata.fields
        .filter((f) => f.duplicateKey)
        .map((f, idx) => used.values[r][metadata.fields.indexOf(f)]?.toString() ?? "")
        .join("|");

      if (duplicateComposite && duplicateSet.has(duplicateComposite)) {
        issues.push({ rowNumber: r + 1, columnName: "ROW", message: "Duplicate row detected" });
      }
      duplicateSet.add(duplicateComposite);
    }

    await highlightIssues(sheet, metadata, issues);
    return issues;
  });
}

async function highlightIssues(
  sheet: Excel.Worksheet,
  metadata: EndpointMetadata,
  issues: ValidationIssue[]
): Promise<void> {
  const byFieldIndex = new Map(metadata.fields.map((f, i) => [f.name, i]));

  issues.forEach((issue) => {
    const col = byFieldIndex.get(issue.columnName);
    if (col !== undefined) {
      const range = sheet.getCell(issue.rowNumber - 1, col);
      range.format.fill.color = "#FFD6D6";
    }
  });
}
