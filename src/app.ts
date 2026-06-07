import express from "express";
import productsRouter from "./routes/products.routes";
import { errorHandler } from "./middlewares/error-handler";
import { logger } from "./lib/logger";
import pinoHttp from "pino-http";
import authRouter from "./routes/auth.routes";

export const app = express();

app.use(express.json()); // middleware to parse the body of the request. 

app.use(pinoHttp({ logger }));

app.get("/", (_req, res) => {
  res.status(200).json({ message: "Running..." });
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/auth", authRouter);

app.use("/products", productsRouter);

app.use(errorHandler);
