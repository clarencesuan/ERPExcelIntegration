import { Router } from "express";

export const authRouter = Router();

authRouter.post("/connect", (_req, res) => {
  res.json({
    accessToken: "prototype-access-token",
    expiresAt: Date.now() + 15 * 60_000,
    userName: "prototype.user@neureo.com",
    roles: ["ERP_AP_UPLOAD", "ERP_JOURNAL_UPLOAD"]
  });
});

authRouter.post("/refresh", (_req, res) => {
  res.json({
    accessToken: "prototype-refreshed-token",
    expiresAt: Date.now() + 15 * 60_000,
    userName: "prototype.user@neureo.com",
    roles: ["ERP_AP_UPLOAD", "ERP_JOURNAL_UPLOAD"]
  });
});
