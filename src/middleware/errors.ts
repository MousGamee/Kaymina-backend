import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  // Zod
  if (err instanceof ZodError) {
    return res.status(400).json({
      code: "VALIDATION_ERROR",
      message: "Invalid request",
      details: err.flatten(),
    });
  }

  // Custom error shape
  const status = err?.status ?? 500;
  const code = err?.code ?? "INTERNAL_ERROR";
  const message = err?.message ?? "Something went wrong";

  return res.status(status).json({ code, message });
}