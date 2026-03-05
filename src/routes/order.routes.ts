import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth";
import { adminListOrders, checkout, getMyOrder, listMyOrders } from "../controllers/order.controller";

export const orderRouter = Router();

orderRouter.use(requireAuth);

orderRouter.post("/orders/checkout", checkout);
orderRouter.get("/orders", listMyOrders);
orderRouter.get("/orders/:id", getMyOrder);

// Admin
orderRouter.get("/admin/orders", requireRole("ADMIN"), adminListOrders);