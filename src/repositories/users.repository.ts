import { prisma } from "../lib/prisma";

export type CreateUserInput = {
  email: string;
  passwordHash: string;
};

export const usersRepository = {

  findByEmail: (email: string) => {
    return prisma.user.findUnique({ where: { email } });
  },

  create: (input: CreateUserInput) => {
    return prisma.user.create({ 
        data: {
            ...input
        },
    });
  },
};