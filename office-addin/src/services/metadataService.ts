import { ensureValidToken } from "../auth/sso";
import { EndpointMetadata } from "../types/metadata";

export async function getEndpointMetadata(endpointKey: string): Promise<EndpointMetadata> {
  const token = await ensureValidToken();
  const response = await fetch(`https://localhost:4000/api/metadata/${encodeURIComponent(endpointKey)}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error(`Metadata fetch failed (${response.status})`);
  }

  return (await response.json()) as EndpointMetadata;
}
