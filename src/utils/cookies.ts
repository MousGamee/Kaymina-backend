import type { Response } from "express";

export const ACCESS_COOKIE_NAME = "access_token";

export function setAccessCookie(res: Response, token: string) {
  const isProd = process.env.NODE_ENV === "production";

  res.cookie(ACCESS_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: 1000 * 60 * 60, // 1h (le JWT expire avant si 15m)
  });
}

export function clearAccessCookie(res: Response) {
  const isProd = process.env.NODE_ENV === "production";

  res.clearCookie(ACCESS_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  });
}