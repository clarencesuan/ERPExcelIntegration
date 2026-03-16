import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/authz";
import { submitToErp } from "../services/erpProxy";
import { getEndpointDefinition } from "../services/metadataRegistry";

export const submitRouter = Router();

submitRouter.post("/", requireAuth, async (req, res, next) => {
  const { endpointKey } = req.body as { endpointKey?: string };
  if (!endpointKey) {
    res.status(400).json({ error: "endpointKey is required" });
    return;
  }

  const endpoint = getEndpointDefinition(endpointKey);
  if (!endpoint) {
    res.status(404).json({ error: "Endpoint metadata not found" });
    return;
  }

  return requireRole(endpoint.allowedRoles)(req, res, next);
}, async (req, res) => {
  const { endpointKey, rows } = req.body as { endpointKey: string; rows: Record<string, unknown>[] };
  const endpoint = getEndpointDefinition(endpointKey)!;

  const results = await submitToErp(endpoint, rows || []);
  res.json(results);
});
