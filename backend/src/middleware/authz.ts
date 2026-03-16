import { NextFunction, Request, Response } from "express";

export interface SessionPrincipal {
  userName: string;
  roles: string[];
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  // Prototype-only token parsing placeholder.
  (req as Request & { principal?: SessionPrincipal }).principal = {
    userName: "prototype.user@neureo.com",
    roles: ["ERP_AP_UPLOAD", "ERP_JOURNAL_UPLOAD"]
  };

  next();
}

export function requireRole(requiredRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const principal = (req as Request & { principal?: SessionPrincipal }).principal;
    const authorized = principal?.roles.some((role) => requiredRoles.includes(role));
    if (!authorized) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    next();
  };
}
