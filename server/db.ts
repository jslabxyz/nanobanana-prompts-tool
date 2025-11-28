import { eq, like, or, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, categories, prompts, InsertCategory, InsertPrompt } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Category helpers
export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories).orderBy(categories.name);
}

export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function insertCategory(category: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(categories).values(category);
}

// Prompt helpers
export async function getAllPrompts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(prompts).where(eq(prompts.isPublic, 1)).orderBy(desc(prompts.createdAt));
}

export async function getPromptsByCategory(categoryId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(prompts)
    .where(eq(prompts.categoryId, categoryId))
    .orderBy(desc(prompts.createdAt));
}

export async function getPromptById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(prompts).where(eq(prompts.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function searchPrompts(query: string) {
  const db = await getDb();
  if (!db) return [];
  const searchPattern = `%${query}%`;
  return await db.select().from(prompts)
    .where(
      or(
        like(prompts.title, searchPattern),
        like(prompts.description, searchPattern),
        like(prompts.prompt, searchPattern)
      )
    )
    .orderBy(desc(prompts.createdAt));
}

export async function insertPrompt(prompt: InsertPrompt) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Set default source to JSLabs
  const promptWithSource = {
    ...prompt,
    source: "JSLabs",
    sourceUrl: "https://www.jsher.com",
  };
  
  const result = await db.insert(prompts).values(promptWithSource);
  const insertId = Number(result[0].insertId);
  
  // Return the created prompt
  return await getPromptById(insertId);
}

export async function getUserPrompts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(prompts)
    .where(eq(prompts.userId, userId))
    .orderBy(desc(prompts.createdAt));
}
