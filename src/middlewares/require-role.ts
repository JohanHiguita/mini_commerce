import type { RequestHandler } from "express";
import { ApiError } from "../errors/api-error";

export function requireRole(role: string): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "UNAUTHORIZED", "Unauthorized"));
    }

    if (req.user.role !== role) {
      return next(new ApiError(403, "FORBIDDEN", "Forbidden"));
    }

    return next();
  };
}