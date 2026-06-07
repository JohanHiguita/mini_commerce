import { Router } from "express";
import { ApiError } from "../errors/api-error";
import { productsRepository } from "../repositories/products.repository";
import * as z from "zod";
import { requireAuth } from "../middlewares/require-auth";
import { requireRole } from "../middlewares/require-role";

const productsRouter = Router();

const productSchema = z.object({
  name: z.string().min(3).max(100),
  priceInCents: z.int().positive(),
  currency: z.enum(["USD"]),
});

const paginationSchema = z.object({
  limit: z.coerce.number().int().positive().max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

productsRouter.get("/", async (req, res, next) => {
  const result = paginationSchema.safeParse(req.query);

  if (!result.success) {
    return next(new ApiError(400, "VALIDATION_ERROR", result.error.message));
  }

  const { limit, offset } = result.data;

  const products = await productsRepository.findAll({ limit, offset });
  const count = await productsRepository.count();
  res.json({
    data: products,
    meta: {
      limit,
      offset,
      total: count,
    },
  });
});

productsRouter.get("/:id", async (req, res, next) => {
  const product = await productsRepository.findById(req.params.id);
  if (!product) {
    return next(new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found")); // next is used to pass the error to the error handler
  }
  res.json({ data: product });
});

productsRouter.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  async (req, res, next) => {
    // safeParse is used to parse the body of the request and return a result object
    const result = productSchema.safeParse(req.body);

    if (!result.success) {
      return next(new ApiError(400, "VALIDATION_ERROR", result.error.message));
    }

    const product = await productsRepository.create(result.data);
    res.status(201).json({ data: product });
  },
);

export default productsRouter;
