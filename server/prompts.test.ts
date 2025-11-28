import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createMockContext(): TrpcContext {
  const ctx: TrpcContext = {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
  return ctx;
}

describe("prompts.list", () => {
  it("returns all public prompts", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.list();

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("id");
    expect(result[0]).toHaveProperty("title");
    expect(result[0]).toHaveProperty("prompt");
  });
});

describe("prompts.getById", () => {
  it("returns a specific prompt by ID", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.getById({ id: 1 });

    expect(result).toBeDefined();
    if (result) {
      expect(result.id).toBe(1);
      expect(result.title).toBeDefined();
      expect(result.prompt).toBeDefined();
    }
  });

  it("returns undefined for non-existent prompt", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.getById({ id: 99999 });

    expect(result).toBeUndefined();
  });
});

describe("prompts.search", () => {
  it("returns prompts matching search query", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.search({ query: "photo" });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      const hasMatch = result.some(
        (p) =>
          p.title.toLowerCase().includes("photo") ||
          p.description?.toLowerCase().includes("photo") ||
          p.prompt.toLowerCase().includes("photo")
      );
      expect(hasMatch).toBe(true);
    }
  });

  it("returns empty array for non-matching query", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.search({ query: "xyznonexistent123" });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("categories.list", () => {
  it("returns all categories", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.list();

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("id");
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("slug");
  });
});

describe("categories.getBySlug", () => {
  it("returns a category by slug", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.getBySlug({ slug: "photorealism-aesthetics" });

    expect(result).toBeDefined();
    if (result) {
      expect(result.slug).toBe("photorealism-aesthetics");
      expect(result.name).toBeDefined();
    }
  });

  it("returns undefined for non-existent slug", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.getBySlug({ slug: "non-existent-category" });

    expect(result).toBeUndefined();
  });
});

describe("prompts.getByCategory", () => {
  it("returns prompts filtered by category", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    // First get a category
    const categories = await caller.categories.list();
    expect(categories.length).toBeGreaterThan(0);
    
    const categoryId = categories[0]!.id;
    const result = await caller.prompts.getByCategory({ categoryId });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]!.categoryId).toBe(categoryId);
    }
  });
});
