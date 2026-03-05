import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth.route";
import { errorHandler } from "./middleware/errors";
import { catalogRouter } from "./routes/catalog.routes";
import { adminRouter } from "./routes/admin.routes";
import { cartRouter } from "./routes/cart.routes";
import { orderRouter } from "./routes/order.routes";

export const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:3000"],
    credentials: true, // IMPORTANT pour cookies
  })
);


// Routes
app.use("/", catalogRouter);
app.use("/admin", adminRouter);
app.use("/auth", authRouter);
app.use(cartRouter);  
app.use(orderRouter);


app.get("/health", (_req, res) => res.json({ ok: true }));


app.use(errorHandler);