import type { RequestHandler } from "express";
import { ApiError } from "../errors/api-error";
import { verifyAccessToken } from "../lib/jwt";

export const requireAuth: RequestHandler = (req, _res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return next(new ApiError(401, "UNAUTHORIZED", "Unauthorized"));
  }

  const token = authorization.slice("Bearer ".length);

  try {
    const payload = verifyAccessToken(token);

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };

    return next();
  } catch {
    return next(new ApiError(401, "UNAUTHORIZED", "Unauthorized"));
  }
};