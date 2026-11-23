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

interface Transaction {
  id: string;
  userId: string;
  serviceId: string;
  serviceTitle: string;
  vendorId?: string;
  vendorName?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  respondedAt?: string;
  userEmail?: string;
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

    // Fetch all bookings/transactions
    const allBookings = await db
      .collection("bookings")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    // Map both the better-auth `id` and the Mongo `_id` so older records
    // (which reference the Mongo `_id`) still resolve to an email.
    const users = await db.collection("users").find({}).toArray();
    const userMap = new Map<string, string>();
    users.forEach((u) => {
      const email = String(u.email ?? "unknown");
      if (u.id) userMap.set(String(u.id), email);
      if (u._id) userMap.set(u._id.toString(), email);
    });

    const formatted: Transaction[] = allBookings.map((b) => ({
      id: String(b.id ?? b._id),
      userId: String(b.userId ?? ""),
      serviceId: String(b.serviceId ?? ""),
      serviceTitle: String(b.serviceTitle ?? ""),
      vendorId: b.vendorId ? String(b.vendorId) : undefined,
      vendorName: b.vendorName ? String(b.vendorName) : undefined,
      status: (b.status as Transaction["status"]) ?? "pending",
      createdAt:
        b.createdAt instanceof Date
          ? b.createdAt.toISOString()
          : new Date(String(b.createdAt ?? Date.now())).toISOString(),
      respondedAt:
        b.respondedAt instanceof Date
          ? b.respondedAt.toISOString()
          : b.respondedAt
            ? new Date(String(b.respondedAt)).toISOString()
            : undefined,
      userEmail: userMap.get(String(b.userId ?? "")) ?? "unknown",
    }));

    return new Response(JSON.stringify({ transactions: formatted }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Admin transactions API error:", err);
    return new Response(JSON.stringify({ error: "Failed to fetch transactions" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
