import { EndpointMetadata } from "../types/metadata";

function toExcelColumnName(index: number): string {
  let dividend = index + 1;
  let name = "";
  while (dividend > 0) {
    const modulo = (dividend - 1) % 26;
    name = String.fromCharCode(65 + modulo) + name;
    dividend = Math.floor((dividend - modulo) / 26);
  }
  return name;
}

export async function generateTemplate(metadata: EndpointMetadata): Promise<void> {
  await Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getActiveWorksheet();
    sheet.getUsedRangeOrNullObject().clear();

    const headers = metadata.fields.map((f) => f.label);
    const headerRange = sheet.getRangeByIndexes(0, 0, 1, headers.length);
    headerRange.values = [headers];
    headerRange.format.fill.color = "#0F6CBD";
    headerRange.format.font.color = "white";
    headerRange.format.font.bold = true;

    metadata.fields.forEach((field, index) => {
      if (field.helpText) {
        sheet.getCell(0, index).notes.add(field.helpText);
      }
    });

    const rightEdge = toExcelColumnName(headers.length - 1);
    const table = sheet.tables.add(`A1:${rightEdge}2`, true);
    table.name = `tbl_${metadata.endpointKey.replace(/[^a-zA-Z0-9]/g, "_")}`;
    table.getDataBodyRange().clear();

    await context.sync();
  });
}
