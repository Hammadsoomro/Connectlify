import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import PhoneNumber from "../models/PhoneNumber.js";
import connectDB from "../db/connection.js";
import twilioService from "../services/twilioService.js";

// Load environment variables
dotenv.config();

const PHONE_NUMBER_TO_ADD = "+18254351943";
const ADMIN_EMAIL = "hammadsoomro810@gmail.com";

async function addTwilioNumber() {
  try {
    // Connect to database
    await connectDB();

    // Find the admin user
    const adminUser = await User.findOne({ email: ADMIN_EMAIL, role: "admin" });

    if (!adminUser) {
      console.error(`❌ Admin user with email ${ADMIN_EMAIL} not found.`);
      process.exit(1);
    }

    console.log(`✅ Found admin user: ${adminUser.email}`);

    // Check if number already exists in database
    const existingNumber = await PhoneNumber.findOne({
      number: PHONE_NUMBER_TO_ADD,
    });

    if (existingNumber && existingNumber.userId.toString() === adminUser._id.toString()) {
      console.log(`⚠️  This number is already registered for your account`);
      process.exit(0);
    }

    if (existingNumber) {
      console.error(
        `❌ This phone number is already registered by another user`,
      );
      process.exit(1);
    }

    // Fetch the incoming phone number from Twilio
    console.log(`Fetching phone number details from Twilio...`);
    const twilioNumber = await twilioService.getIncomingPhoneNumber(
      PHONE_NUMBER_TO_ADD,
    );

    console.log(
      `✅ Found number in Twilio account: ${PHONE_NUMBER_TO_ADD}`,
    );

    // Determine type
    const isTollFree =
      PHONE_NUMBER_TO_ADD.includes("844") ||
      PHONE_NUMBER_TO_ADD.includes("833") ||
      PHONE_NUMBER_TO_ADD.includes("800") ||
      PHONE_NUMBER_TO_ADD.includes("888") ||
      PHONE_NUMBER_TO_ADD.includes("877") ||
      PHONE_NUMBER_TO_ADD.includes("866");

    // Save to database
    const addedNumber = new PhoneNumber({
      userId: adminUser._id,
      number: PHONE_NUMBER_TO_ADD,
      twilioSid: twilioNumber.sid,
      isActive: false,
      location: twilioNumber.friendlyName || "United States",
      country: "United States",
      type: isTollFree ? "toll-free" : "local",
      price: "$1.00/month",
      status: "active",
    });

    await addedNumber.save();
    console.log(`✅ Phone number saved to database`);

    // Update user's phone numbers array
    await User.findByIdAndUpdate(adminUser._id, {
      $addToSet: { phoneNumbers: PHONE_NUMBER_TO_ADD },
    });

    console.log(`\n✅ Successfully added phone number to your account!`);
    console.log(`📱 Number: ${PHONE_NUMBER_TO_ADD}`);
    console.log(`👤 Account: ${adminUser.email}`);
    console.log(`\nYou can now use this number to send SMS messages.`);

    process.exit(0);
  } catch (error: any) {
    console.error(`❌ Error adding phone number:`, error.message);

    if (error.message.includes("not found")) {
      console.error(
        `\nMake sure the number ${PHONE_NUMBER_TO_ADD} is owned by your Twilio account.`,
      );
    }

    process.exit(1);
  }
}

// Run the script
addTwilioNumber();
