import mongoose from "mongoose";
import dotenv from "dotenv";
import PhoneNumber from "../models/PhoneNumber.js";
import User from "../models/User.js";

dotenv.config();

async function checkData() {
  try {
    await mongoose.connect(process.env.DB_URL as string);
    console.log("Connected to MongoDB");

    // Check users
    const users = await User.find({});
    console.log("\n📋 Users in database:");
    users.forEach((user: any) => {
      console.log(`  - ${user.email} (${user.role})`);
      console.log(`    Phone Numbers: ${user.phoneNumbers}`);
    });

    // Check phone numbers
    const numbers = await PhoneNumber.find({});
    console.log("\n📞 Phone Numbers in database:");
    numbers.forEach((num: any) => {
      console.log(`  - ${num.number}`);
      console.log(`    Status: ${num.status}`);
      console.log(`    IsActive: ${num.isActive}`);
      console.log(`    User ID: ${num.userId}`);
    });

    process.exit(0);
  } catch (error: any) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

checkData();
