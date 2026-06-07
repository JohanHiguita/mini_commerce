import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import * as z from "zod";

const accessTokenPayloadSchema = z.object({
  sub: z.string(),
  email: z.email(),
  role: z.string(),
});

export function signAccessToken(payload: AccessTokenPayload) {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const payload = jwt.verify(token, env.JWT_SECRET);
  return accessTokenPayloadSchema.parse(payload);
}

export type AccessTokenPayload = z.infer<typeof accessTokenPayloadSchema>;
