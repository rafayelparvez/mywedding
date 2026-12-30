/**
 * Seed script — creates one admin/staff user for the MyWedding platform.
 *
 * How it works:
 *   1. Signs up a new user via the in-app Better Auth endpoint
 *      (POST /api/auth/sign-up/email) — required role "user" since admin
 *      is not a valid registration role.
 *   2. Promotes the account to "admin" by writing the role directly to
 *      MongoDB (the role field is input: false so it cannot be set via API).
 *
 * Run once from the mywedding/ directory:
 *   node src/scripts/seed-admin.mjs
 *
 * The Next.js dev server (npm run dev) must already be running on port 3000.
 */

import "dotenv/config";
import { MongoClient } from "mongodb";

const BASE_URL = "http://localhost:3000";
const STAFF_EMAIL = process.env.SEED_EMAIL || "staff@mywedding.app";
const STAFF_PASSWORD = process.env.SEED_PASSWORD || "Staff@123";
const STAFF_NAME = process.env.SEED_NAME || "MyWedding Staff";

async function main() {
  // ── Step 1: sign up via Better Auth ──────────────────────────────────────
  console.log(`Creating user ${STAFF_EMAIL} …`);

  const signUp = await fetch(`${BASE_URL}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: STAFF_EMAIL,
      password: STAFF_PASSWORD,
      name: STAFF_NAME,
      requestedRole: "user", // "admin" is not a valid registration role
    }),
  });

  const signUpData = await signUp.json();

  if (!signUp.ok) {
    const errMsg =
      signUpData?.error?.message ||
      signUpData?.message ||
      `HTTP ${signUp.status}`;
    // Duplicate email is fine — just proceed to the promotion step
    if (signUp.status === 400 && /already|duplicate|exists/i.test(errMsg)) {
      console.log("User already exists — will check current role.");
    } else {
      console.error("Sign-up failed:", errMsg);
      process.exit(1);
    }
  } else {
    console.log("Sign-up successful.");
  }

  // ── Step 2: promote to admin directly in MongoDB ────────────────────────
  const uri = process.env.BETTER_AUTH_DB_URI;
  if (!uri) {
    console.error("BETTER_AUTH_DB_URI is not set in .env");
    process.exit(1);
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db("mywedding");
  // Better Auth stores users in the singular "user" collection
  const user = await db.collection("user").findOne({ email: STAFF_EMAIL });

  if (!user) {
    await client.close();
    console.error("User not found in database after sign-up.");
    process.exit(1);
  }

  await db.collection("user").updateOne(
    { _id: user._id },
    {
      $set: {
        role: "admin",
        subscriptionPlan: "premium",
        isBlocked: false,
      },
    }
  );

  console.log(`\n✅ Admin account ready:\n`);
  console.log(`   Email:    ${STAFF_EMAIL}`);
  console.log(`   Password: ${STAFF_PASSWORD}`);
  console.log(`   Role:     admin (premium)`);
  console.log(`   User ID:  ${String(user.id ?? user._id)}`);
  console.log(`   Login at: ${BASE_URL}/login\n`);

  await client.close();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
