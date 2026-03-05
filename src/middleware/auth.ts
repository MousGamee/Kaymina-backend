import type { NextFunction, Request, Response } from "express";
import { ACCESS_COOKIE_NAME } from "../utils/cookies";
import { verifyAccessToken } from "../utils/jwt";

export type AuthUser = { userId: string; role: "ADMIN" | "CUSTOMER" };

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[ACCESS_COOKIE_NAME];
  if (!token) return res.status(401).json({ code: "UNAUTHORIZED", message: "Missing auth token" });

  try {
    const payload = verifyAccessToken(token);
    req.user = { userId: payload.userId, role: payload.role as AuthUser["role"] };
    return next();
  } catch {
    return res.status(401).json({ code: "UNAUTHORIZED", message: "Invalid or expired token" });
  }
}

export function requireRole(role: AuthUser["role"]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ code: "UNAUTHORIZED", message: "Not authenticated" });
    if (req.user.role !== role) return res.status(403).json({ code: "FORBIDDEN", message: "Insufficient role" });
    return next();
  };
}