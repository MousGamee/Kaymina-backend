import type { Request, Response } from "express";
import { prisma } from "../prisma";

async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

export async function getCart(req: Request, res: Response) {
  const userId = req.user!.userId;

  const cart = await getOrCreateCart(userId);

  const full = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          variant: {
            include: {
              product: {
                include: { images: { orderBy: { position: "asc" } } },
              },
            },
          },
        },
      },
    },
  });

  res.json({ cart: full });
}

export async function addCartItem(req: Request, res: Response) {
  const userId = req.user!.userId;
  const { variantId, quantity } = req.body as { variantId: string; quantity: number };

  const cart = await getOrCreateCart(userId);

  // Vérifier que la variante existe + stock
  const variant = await prisma.variant.findUnique({
    where: { id: variantId },
    include: { product: true },
  });
  if (!variant) return res.status(404).json({ code: "NOT_FOUND", message: "Variant not found" });
  if (quantity <= 0) return res.status(400).json({ code: "BAD_REQUEST", message: "Quantity must be > 0" });

  // quantité déjà dans le panier
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });

  const currentQty = existing?.quantity ?? 0;
  const newQty = currentQty + quantity;

  if (newQty > variant.stock) {
    return res.status(400).json({
      code: "OUT_OF_STOCK",
      message: `Not enough stock. Available: ${variant.stock}, requested total in cart: ${newQty}`,
    });
  }

  const item = await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    update: { quantity: { increment: quantity } },
    create: { cartId: cart.id, variantId, quantity },
  });

  res.status(201).json({ item });
}

export async function updateCartItem(req: Request, res: Response) {
  const userId = req.user!.userId;
  const { id } = req.params;
  const { quantity } = req.body as { quantity: number };

  if (quantity < 0) {
    return res.status(400).json({ code: "BAD_REQUEST", message: "Quantity must be >= 0" });
  }

  const cart = await getOrCreateCart(userId);

  const item = await prisma.cartItem.findUnique({
    where: { id },
    include: { variant: true },
  });

  if (!item || item.cartId !== cart.id) {
    return res.status(404).json({ code: "NOT_FOUND", message: "Cart item not found" });
  }

  if (quantity === 0) {
    await prisma.cartItem.delete({ where: { id } });
    return res.status(204).send();
  }

  if (quantity > item.variant.stock) {
    return res.status(400).json({
      code: "OUT_OF_STOCK",
      message: `Not enough stock. Available: ${item.variant.stock}`,
    });
  }

  const updated = await prisma.cartItem.update({
    where: { id },
    data: { quantity },
  });

  res.json({ item: updated });
}

export async function deleteCartItem(req: Request, res: Response) {
  const userId = req.user!.userId;
  const { id } = req.params;

  const cart = await getOrCreateCart(userId);

  const item = await prisma.cartItem.findUnique({ where: { id } });
  if (!item || item.cartId !== cart.id) {
    return res.status(404).json({ code: "NOT_FOUND", message: "Cart item not found" });
  }

  await prisma.cartItem.delete({ where: { id } });
  res.status(204).send();
}