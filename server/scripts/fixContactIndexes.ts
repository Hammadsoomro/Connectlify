import mongoose from "mongoose";
import dotenv from "dotenv";
import Contact from "../models/Contact.js";

dotenv.config();

async function fixIndexes() {
  try {
    await mongoose.connect(process.env.DB_URL as string);
    console.log("Connected to MongoDB");

    // Get the collection
    const collection = Contact.collection;

    // List current indexes
    console.log("\n📋 Current indexes:");
    const indexes = await collection.getIndexes();
    Object.keys(indexes).forEach((indexName) => {
      console.log(`  - ${indexName}:`, indexes[indexName]);
    });

    // Drop the broken index if it exists
    try {
      await collection.dropIndex("userId_1_phone_1");
      console.log("\n✅ Dropped broken index 'userId_1_phone_1'");
    } catch (e: any) {
      if (e.code === 27) {
        console.log(
          "\n✅ Index 'userId_1_phone_1' doesn't exist (already clean)",
        );
      } else {
        console.log("Note:", e.message);
      }
    }

    // Recreate the correct indexes
    console.log("\n🔄 Recreating indexes...");
    await Contact.collection.dropIndexes();
    console.log("✅ Dropped all indexes");

    await Contact.syncIndexes();
    console.log("✅ Recreated all indexes");

    // Verify new indexes
    console.log("\n📋 New indexes:");
    const newIndexes = await collection.getIndexes();
    Object.keys(newIndexes).forEach((indexName) => {
      console.log(`  - ${indexName}:`, newIndexes[indexName]);
    });

    console.log("\n✅ Index fix completed successfully!");
    process.exit(0);
  } catch (error: any) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

fixIndexes();
