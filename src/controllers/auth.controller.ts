import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../prisma";
import { signAccessToken } from "../utils/jwt";
import { clearAccessCookie, setAccessCookie } from "../utils/cookies";

export async function register(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ code: "EMAIL_TAKEN", message: "Email already in use" });

  const hash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { email, password: hash },
    select: { id: true, email: true, role: true, createdAt: true },
  });

  const token = signAccessToken({ userId: user.id, role: user.role });
  setAccessCookie(res, token);

  return res.status(201).json({ user });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ code: "INVALID_CREDENTIALS", message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ code: "INVALID_CREDENTIALS", message: "Invalid credentials" });

  const token = signAccessToken({ userId: user.id, role: user.role });
  setAccessCookie(res, token);

  return res.json({
    user: { id: user.id, email: user.email, role: user.role, createdAt: user.createdAt },
  });
}

export async function logout(_req: Request, res: Response) {
  clearAccessCookie(res);
  return res.status(204).send();
}

export async function me(req: Request, res: Response) {
  const userId = req.user!.userId;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true, createdAt: true },
  });

  return res.json({ user });
}