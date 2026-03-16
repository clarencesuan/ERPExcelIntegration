export type FieldType = "string" | "number" | "integer" | "date" | "boolean";

export interface EndpointField {
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
  maxLength?: number;
  format?: string;
  allowedValues?: string[];
  targetPath: string;
  duplicateKey?: boolean;
  helpText?: string;
}

export interface EndpointMetadata {
  endpointKey: string;
  displayName: string;
  endpointUrl: string;
  method: "POST" | "PUT";
  payloadRoot: string;
  fields: EndpointField[];
}

export interface ValidationIssue {
  rowNumber: number;
  columnName: string;
  message: string;
}

export interface SubmitResult {
  rowNumber: number;
  status: "Success" | "Failed";
  message: string;
  erpReferenceNo?: string;
}
