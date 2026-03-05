import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate";
import { requireAuth, requireRole } from "../middleware/auth";
import { addImage, addVariant, createCategory, createProduct, updateProduct } from "../controllers/admin.controller";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole("ADMIN"));

const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2),
  }),
});

const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    description: z.string().min(1),
    price: z.number().positive(),
    categoryId: z.string().uuid(),
  }),
});

const updateProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().min(1).optional(),
    price: z.number().positive().optional(),
    categoryId: z.string().uuid().optional(),
  }),
});

const addVariantSchema = z.object({
  body: z.object({
    size: z.string().min(1),
    color: z.string().min(1),
    stock: z.number().int().min(0),
  }),
});

const addImageSchema = z.object({
  body: z.object({
    url: z.string().url(),
    position: z.number().int().min(0).optional(),
  }),
});

adminRouter.post("/categories", validate(createCategorySchema), createCategory);
adminRouter.post("/products", validate(createProductSchema), createProduct);
adminRouter.patch("/products/:id", validate(updateProductSchema), updateProduct);
adminRouter.post("/products/:id/variants", validate(addVariantSchema), addVariant);
adminRouter.post("/products/:id/images", validate(addImageSchema), addImage);