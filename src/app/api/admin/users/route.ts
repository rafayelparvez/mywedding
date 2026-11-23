import { headers } from "next/headers";
import { MongoClient } from "mongodb";
import { auth } from "@/lib/auth";

let client: MongoClient | null = null;

function ensureClient(): MongoClient {
  if (!client) {
    const uri = process.env.BETTER_AUTH_DB_URI;
    if (!uri) {
      throw new Error("BETTER_AUTH_DB_URI environment variable is not set");
    }
    client = new MongoClient(uri);
  }
  return client;
}

interface AdminUser {
  id: string;
  name: string | null;
  email: string | null;
  role: "user" | "vendor" | "admin";
  image?: string | null;
  createdAt: string;
}

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session || session.user.role !== "admin") {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const mongo = ensureClient();
    await mongo.connect();
    const db = mongo.db("mywedding");

    // Fetch all users from the auth users collection
    const users = await db
      .collection("users")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const formattedUsers: AdminUser[] = users.map((u) => ({
      id: String(u.id ?? u._id),
      name: u.name ?? null,
      email: u.email ?? "",
      role: (u.role as AdminUser["role"]) ?? "user",
      image: u.image ?? null,
      createdAt:
        u.createdAt instanceof Date
          ? u.createdAt.toISOString()
          : new Date(String(u.createdAt ?? Date.now())).toISOString(),
    }));

    return new Response(JSON.stringify({ users: formattedUsers }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Admin users API error:", err);
    return new Response(JSON.stringify({ error: "Failed to fetch users" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
