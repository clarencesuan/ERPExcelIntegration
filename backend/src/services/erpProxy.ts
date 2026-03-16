import { EndpointDefinition } from "./metadataRegistry";

export interface SubmissionResult {
  rowNumber: number;
  status: "Success" | "Failed";
  message: string;
  erpReferenceNo?: string;
}

export async function submitToErp(
  endpoint: EndpointDefinition,
  rows: Record<string, unknown>[]
): Promise<SubmissionResult[]> {
  return rows.map((row, index) => ({
    rowNumber: index + 2,
    status: "Success",
    message: `Submitted to ${endpoint.endpointUrl}`,
    erpReferenceNo: `${endpoint.endpointKey.toUpperCase()}-${1000 + index}`
  }));
}
