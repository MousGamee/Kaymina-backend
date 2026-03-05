import { Router } from "express";
import { getProduct, listCategories, listProducts } from "../controllers/catalog.controller";

export const catalogRouter = Router();

catalogRouter.get("/categories", listCategories);
catalogRouter.get("/products", listProducts);
catalogRouter.get("/products/:id", getProduct);