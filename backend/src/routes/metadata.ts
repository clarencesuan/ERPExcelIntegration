import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/authz";
import { getEndpointDefinition } from "../services/metadataRegistry";

export const metadataRouter = Router();

metadataRouter.get("/:endpointKey", requireAuth, (req, res, next) => {
  const endpoint = getEndpointDefinition(req.params.endpointKey);
  if (!endpoint) {
    res.status(404).json({ error: "Endpoint metadata not found" });
    return;
  }

  return requireRole(endpoint.allowedRoles)(req, res, next);
}, (req, res) => {
  const endpoint = getEndpointDefinition(req.params.endpointKey);
  res.json(endpoint);
});
