import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { addCartItem, deleteCartItem, getCart, updateCartItem } from "../controllers/cart.controller";

export const cartRouter = Router();

cartRouter.use(requireAuth);

cartRouter.get("/cart", getCart);

const addItemSchema = z.object({
  body: z.object({
    variantId: z.string().uuid(),
    quantity: z.number().int().min(1),
  }),
});
cartRouter.post("/cart/items", validate(addItemSchema), addCartItem);

const updateItemSchema = z.object({
  body: z.object({
    quantity: z.number().int().min(0),
  }),
});
cartRouter.patch("/cart/items/:id", validate(updateItemSchema), updateCartItem);

cartRouter.delete("/cart/items/:id", deleteCartItem);