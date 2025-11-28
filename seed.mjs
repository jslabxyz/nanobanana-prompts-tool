import { drizzle } from "drizzle-orm/mysql2";
import { categories, prompts } from "./drizzle/schema.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function seed() {
  const db = drizzle(process.env.DATABASE_URL);
  
  // Read prompts from JSON
  const promptsData = JSON.parse(readFileSync(join(__dirname, "prompts.json"), "utf-8"));
  
  // Extract unique categories
  const uniqueCategories = [...new Set(promptsData.map(p => p.category))];
  
  console.log(`Seeding ${uniqueCategories.length} categories...`);
  
  // Create category slug helper
  const slugify = (text) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };
  
  // Insert categories
  const categoryMap = new Map();
  for (const categoryName of uniqueCategories) {
    const slug = slugify(categoryName);
    await db.insert(categories).values({
      name: categoryName,
      slug: slug,
      description: null,
    }).onDuplicateKeyUpdate({
      set: { name: categoryName }
    });
    
    // Fetch the category ID
    const [category] = await db.select().from(categories).where({ slug });
    categoryMap.set(categoryName, category.id);
  }
  
  console.log(`Seeding ${promptsData.length} prompts...`);
  
  // Insert prompts
  for (const promptData of promptsData) {
    const categoryId = categoryMap.get(promptData.category);
    if (!categoryId) {
      console.warn(`Category not found for: ${promptData.category}`);
      continue;
    }
    
    await db.insert(prompts).values({
      categoryId: categoryId,
      title: promptData.title,
      description: promptData.description || null,
      prompt: promptData.prompt,
      imageUrl: promptData.image_url || null,
      source: promptData.source || null,
      sourceUrl: promptData.source_url || null,
      userId: null, // Seeded prompts have no user
      isPublic: 1,
    });
  }
  
  console.log("Seeding completed successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
