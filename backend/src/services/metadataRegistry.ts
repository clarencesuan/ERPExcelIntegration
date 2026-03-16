import fs from "node:fs";
import path from "node:path";

export interface RegistryField {
  name: string;
  label: string;
  type: string;
  required: boolean;
  maxLength?: number;
  allowedValues?: string[];
  format?: string;
  targetPath: string;
  duplicateKey?: boolean;
  helpText?: string;
}

export interface EndpointDefinition {
  endpointKey: string;
  displayName: string;
  endpointUrl: string;
  method: "POST" | "PUT";
  payloadRoot: string;
  allowedRoles: string[];
  fields: RegistryField[];
}

interface RegistryDocument {
  endpoints: EndpointDefinition[];
}

const registryPath = path.resolve(__dirname, "../../metadata/registry.sample.json");

export function loadRegistry(): RegistryDocument {
  const raw = fs.readFileSync(registryPath, "utf8");
  return JSON.parse(raw) as RegistryDocument;
}

export function getEndpointDefinition(endpointKey: string): EndpointDefinition | undefined {
  return loadRegistry().endpoints.find((ep) => ep.endpointKey === endpointKey);
}
