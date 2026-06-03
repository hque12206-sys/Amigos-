import { describe, expect, it } from "vitest";
import { createLoginRequest, getUserRole, login } from "../src/auth.js";

describe("auth demo", () => {
  it("classifies admin users with normalized names", () => {
    expect(getUserRole({ name: " Admin " })).toBe("admin");
    expect(getUserRole({ name: "student" })).toBe("member");
    expect(getUserRole(null)).toBe("guest");
  });

  it("builds a login request with a token from config", () => {
    const request = createLoginRequest(
      { name: "Admin" },
      {
        endpoint: "/internal/login",
        token: "demo-token",
      },
    );

    expect(request).toEqual({
      endpoint: "/internal/login",
      method: "POST",
      headers: {
        Authorization: "Bearer demo-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: "admin", role: "admin" }),
    });
  });

  it("throws when no token is available", () => {
    const previousToken = process.env.API_TOKEN;
    delete process.env.API_TOKEN;

    expect(() => createLoginRequest({ name: "Admin" })).toThrow("Missing API_TOKEN");

    process.env.API_TOKEN = previousToken;
  });

  it("rejects non-admin users without calling the API", async () => {
    const httpClient = {
      post: () => Promise.resolve({ status: 200 }),
    };

    await expect(login({ name: "guest" }, httpClient, { token: "demo-token" })).resolves.toEqual({
      ok: false,
      status: 403,
      reason: "Only admin users can log in to this demo",
    });
  });

  it("sends admin login through the provided HTTP client", async () => {
    const calls = [];
    const httpClient = {
      post: (endpoint, options) => {
        calls.push({ endpoint, options });
        return Promise.resolve({ status: 201 });
      },
    };

    await expect(login({ name: "admin" }, httpClient, { token: "demo-token" })).resolves.toEqual({
      ok: true,
      status: 201,
      reason: "accepted",
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].endpoint).toBe("/api/login");
  });

  it("marks failed API responses as rejected", async () => {
    const httpClient = {
      post: () => Promise.resolve({ status: 500 }),
    };

    await expect(login({ name: "admin" }, httpClient, { token: "demo-token" })).resolves.toEqual({
      ok: false,
      status: 500,
      reason: "rejected",
    });
  });

  it("requires an HTTP client", async () => {
    await expect(login({ name: "admin" }, null, { token: "demo-token" })).rejects.toThrow(
      "httpClient.post is required",
    );
  });
});
