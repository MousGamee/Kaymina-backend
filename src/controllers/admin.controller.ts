import type { Request, Response } from "express";
import { prisma } from "../prisma";

export async function createCategory(req: Request, res: Response) {
  const { name } = req.body as { name: string };

  const category = await prisma.category.create({
    data: { name },
  });

  res.status(201).json({ category });
}

export async function createProduct(req: Request, res: Response) {
  const { name, description, price, categoryId } = req.body as {
    name: string;
    description: string;
    price: number;
    categoryId: string;
  };

  const product = await prisma.product.create({
    data: { name, description, price, categoryId },
  });

  res.status(201).json({ product });
}

export async function updateProduct(req: Request, res: Response) {
  const { id } = req.params;
  const { name, description, price, categoryId } = req.body as Partial<{
    name: string;
    description: string;
    price: number;
    categoryId: string;
  }>;

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(name != null ? { name } : {}),
      ...(description != null ? { description } : {}),
      ...(price != null ? { price } : {}),
      ...(categoryId != null ? { categoryId } : {}),
    },
  });

  res.json({ product });
}

export async function addVariant(req: Request, res: Response) {
  const { id: productId } = req.params;
  const { size, color, stock } = req.body as { size: string; color: string; stock: number };

  const variant = await prisma.variant.create({
    data: { productId, size, color, stock },
  });

  res.status(201).json({ variant });
}

export async function addImage(req: Request, res: Response) {
  const { id: productId } = req.params;
  const { url, position } = req.body as { url: string; position?: number };

  const image = await prisma.image.create({
    data: { productId, url, position: position ?? 0 },
  });

  res.status(201).json({ image });
}