import { drizzle } from "drizzle-orm/mysql2";
import { prompts } from "./drizzle/schema.js";

async function updateSources() {
  const db = drizzle(process.env.DATABASE_URL);
  
  console.log("Updating all prompt sources to JSLabs...");
  
  await db.update(prompts).set({
    source: "JSLabs",
    sourceUrl: "https://www.jsher.com"
  });
  
  console.log("All sources updated successfully!");
  process.exit(0);
}

updateSources().catch((error) => {
  console.error("Update failed:", error);
  process.exit(1);
});
