import { Router } from "express";
import { ApiError } from "../errors/api-error";
import { usersRepository } from "../repositories/users.repository";
import * as z from "zod";
import bcrypt from "bcrypt";
import { signAccessToken } from "../lib/jwt";

const authRouter = Router();

const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(72),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(72),
});

authRouter.post("/register", async (req, res, next) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return next(new ApiError(400, "VALIDATION_ERROR", result.error.message));
  }

  const { email, password } = result.data;

  //validate if the user already exists
  const existingUser = await usersRepository.findByEmail(email);
  if (existingUser) {
    return next(
      new ApiError(409, "EMAIL_ALREADY_EXISTS", "Email already exists"),
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const newUser = await usersRepository.create({ email, passwordHash });

  const { passwordHash: _, ...userWithoutPassword } = newUser;

  res.status(201).json({ data: userWithoutPassword });
});

authRouter.post("/login", async (req, res, next) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return next(new ApiError(400, "VALIDATION_ERROR", result.error.message));
  }

  const { email, password } = result.data;

  const user = await usersRepository.findByEmail(email);
  if (!user) {
    return next(
      new ApiError(401, "INVALID_CREDENTIALS", "Invalid credentials"),
    );
  }
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return next(
      new ApiError(401, "INVALID_CREDENTIALS", "Invalid credentials"),
    );
  }

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  res.status(200).json({
    data: {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    },
  });
});

export default authRouter;
