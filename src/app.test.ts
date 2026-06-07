import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./app";

describe("app", () => {
  it("returns health status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("returns products", async () => {
    const response = await request(app).get("/products");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: expect.any(Array),
    });
    expect(response.body.data[0]).toEqual({
      id: expect.any(String),
      name: expect.any(String),
      priceInCents: expect.any(Number),
      currency: "USD",
      isActive: expect.any(Boolean),
    });
  });

  it("returns 404 when product does not exist", async () => {
    const response = await request(app).get("/products/non-existing-id");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: "PRODUCT_NOT_FOUND",
        message: "Product not found",
      },
    });
  });

  it("creates a product with valid data", async () => {
    const response = await request(app).post("/products").send({
      name: "Product 3",
      priceInCents: 3000,
      currency: "USD",
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      data: {
        id: expect.any(String),
        name: "Product 3",
        priceInCents: 3000,
        currency: "USD",
        isActive: true,
      },
    });
  });

  it("returns 400 when creating a product with invalid data", async () => {
    const response = await request(app).post("/products").send({
      name: "P",
      priceInCents: -1,
      currency: "USD",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: expect.any(String),
      },
    });
  });
});