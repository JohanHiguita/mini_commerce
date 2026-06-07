import { prisma } from "../lib/prisma";

// CreateProductInput is the type of the input for creating a product
export type CreateProductInput = {
  name: string;
  priceInCents: number;
  currency: "USD";
};

export const productsRepository = {
  findAll: (params: { limit: number; offset: number }) => {
    return prisma.product.findMany({
      skip: params.offset,
      take: params.limit,
      orderBy: {
        createdAt: "desc",
      },  
    });
  },

  count: () => {
    return prisma.product.count();
  },

  findById: (id: string) => {
    return prisma.product.findUnique({
      where: {
        id,
      },
    });
  },

  create: (input: CreateProductInput) => {
    return prisma.product.create({
      data: {
        ...input,
        isActive: true,
      },
    });
  },
};
