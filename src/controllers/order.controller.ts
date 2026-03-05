import type { Request, Response } from "express";
import { prisma } from "../prisma";

function badRequest(message: string) {
  return { status: 400, code: "BAD_REQUEST", message };
}

export async function checkout(req: Request, res: Response) {
  const userId = req.user!.userId;

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          variant: { include: { product: true } },
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ code: "EMPTY_CART", message: "Cart is empty" });
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      // Re-check stock + compute total using DB data
      let total = 0;

      for (const item of cart.items) {
        const stock = item.variant.stock;
        if (item.quantity > stock) {
          const name = item.variant.product.name;
          throw badRequest(`Stock insuffisant pour ${name} (${item.variant.size}/${item.variant.color}). Stock: ${stock}`);
        }
        total += Number(item.variant.product.price) * item.quantity;
      }

      const created = await tx.order.create({
        data: {
          userId,
          total,
          items: {
            create: cart.items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              unitPrice: item.variant.product.price,
            })),
          },
        },
        include: {
          items: {
            include: {
              variant: { include: { product: true } },
            },
          },
        },
      });

      // decrement stock
      for (const item of cart.items) {
        await tx.variant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // clear cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return created;
    });

    return res.status(201).json({ order });
  } catch (err: any) {
    // Our own typed error
    if (err?.status && err?.code) {
      return res.status(err.status).json({ code: err.code, message: err.message });
    }
    // Prisma errors / others
    return res.status(500).json({ code: "INTERNAL_ERROR", message: "Checkout failed" });
  }
}

export async function listMyOrders(req: Request, res: Response) {
  const userId = req.user!.userId;

  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: {
          variant: { include: { product: true } },
        },
      },
    },
  });

  res.json({ orders });
}

export async function getMyOrder(req: Request, res: Response) {
  const userId = req.user!.userId;
  const { id } = req.params;

  const order = await prisma.order.findFirst({
    where: { id, userId },
    include: {
      items: {
        include: {
          variant: { include: { product: true } },
        },
      },
    },
  });

  if (!order) return res.status(404).json({ code: "NOT_FOUND", message: "Order not found" });

  res.json({ order });
}

export async function adminListOrders(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20)));

  const [total, orders] = await Promise.all([
    prisma.order.count(),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { id: true, email: true } },
        items: {
          include: {
            variant: { include: { product: true } },
          },
        },
      },
    }),
  ]);

  res.json({ page, limit, total, pages: Math.ceil(total / limit), orders });
}