import type { ErrorRequestHandler } from "express";
import { ApiError } from "../errors/api-error";
import { logger } from "../lib/logger";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  logger.error({err,  method: req.method, path: req.path }, "Request failed");
  if (err instanceof ApiError) {
    const error = {
      error: {
        code: err.code,
        message: err.message,
      },
    };
    res.status(err.statusCode).json(error);
  } else {
    const error = {
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Internal server error",
      },
    };
    res.status(500).json(error);
  }
};
