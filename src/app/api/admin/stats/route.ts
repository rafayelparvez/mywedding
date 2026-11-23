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

/** Interface for admin dashboard stats */
export interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalServices: number;
  pendingServices: number;
  totalTransactions: number;
}

/** Fetch admin dashboard statistics from the database */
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

    const usersCollection = db.collection("users");
    const servicesCollection = db.collection("services");
    const bookingsCollection = db.collection("bookings");

    const [totalUsers, totalVendors, totalCustomers, totalServices, pendingBookings, totalTransactions, pendingServices] =
      await Promise.all([
        usersCollection.countDocuments({}),
        usersCollection.countDocuments({ role: "vendor" }),
        usersCollection.countDocuments({ role: "user" }),
        servicesCollection.countDocuments({ approved: true, active: true }),
        bookingsCollection.countDocuments({ status: "pending" }),
        bookingsCollection.countDocuments({}),
        servicesCollection.countDocuments({ approved: false }),
      ]);

    const stats: AdminStats = {
      totalUsers,
      totalVendors,
      totalCustomers,
      totalServices,
      pendingServices,
      totalTransactions,
    };

    return new Response(JSON.stringify({ stats, pendingBookings }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Admin dashboard stats error:", err);
    return new Response(JSON.stringify({ error: "Failed to fetch dashboard stats" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
