import { MongoClient } from "mongodb";

let client: MongoClient | null = null;

/** Ensure MongoClient is initialized */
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

/** Booking interface */
export interface Booking {
  id: string;
  userId: string;
  serviceId: string;
  serviceTitle: string;
  serviceImage?: string;
  vendorId?: string;
  vendorName?: string;
  eventDate?: string;
  eventLocation?: string;
  message?: string;
  userName?: string;
  userImage?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: Date;
  respondedAt?: Date;
}

/** Booking statistics interface */
export interface BookingStats {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
}

/** Normalize a raw Mongo document into a Booking */
function toBooking(b: Record<string, unknown>): Booking {
  return {
    id: String(b.id ?? b._id ?? ""),
    userId: String(b.userId ?? ""),
    serviceId: String(b.serviceId ?? ""),
    serviceTitle: String(b.serviceTitle ?? ""),
    serviceImage: b.serviceImage ? String(b.serviceImage) : undefined,
    vendorId: b.vendorId ? String(b.vendorId) : undefined,
    vendorName: b.vendorName ? String(b.vendorName) : undefined,
    eventDate: b.eventDate ? String(b.eventDate) : undefined,
    eventLocation: b.eventLocation ? String(b.eventLocation) : undefined,
    message: b.message ? String(b.message) : undefined,
    userName: b.userName ? String(b.userName) : undefined,
    userImage: b.userImage ? String(b.userImage) : undefined,
    status: (b.status as Booking["status"]) ?? "pending",
    createdAt: b.createdAt instanceof Date ? b.createdAt : new Date(String(b.createdAt ?? Date.now())),
    respondedAt:
      b.respondedAt instanceof Date
        ? b.respondedAt
        : b.respondedAt
          ? new Date(String(b.respondedAt))
          : undefined,
  };
}

/** Seed sample bookings into the DB (run once) */
export async function initializeBookings() {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("bookings");

  // Check if bookings already exist
  const existingCount = await collection.countDocuments({});
  if (existingCount > 0) return; // already seeded

  const bookings = [
    // User 1 bookings (user role)
    {
      id: "b1",
      userId: "user-1",
      serviceId: "s1",
      serviceTitle: "Elegant Garden Venue",
      status: "accepted",
      eventDate: "2026-06-12",
      eventLocation: "Rosewood Gardens",
      message: "We would love an outdoor ceremony at sunset.",
      createdAt: new Date(Date.now() - 86400000 * 30),
      respondedAt: new Date(Date.now() - 86400000 * 25),
    },
    {
      id: "b2",
      userId: "user-1",
      serviceId: "s2",
      serviceTitle: "Classic Photography",
      status: "pending",
      eventDate: "2026-07-04",
      eventLocation: "Rosewood Gardens",
      message: "Looking for full-day coverage.",
      createdAt: new Date(Date.now() - 86400000 * 7),
    },
    {
      id: "b3",
      userId: "user-1",
      serviceId: "s3",
      serviceTitle: "Gourmet Catering",
      status: "rejected",
      eventDate: "2026-05-30",
      eventLocation: "Harbour Hall",
      message: "Vegetarian menu for 80 guests.",
      createdAt: new Date(Date.now() - 86400000 * 15),
      respondedAt: new Date(Date.now() - 86400000 * 14),
    },
    {
      id: "b4",
      userId: "user-1",
      serviceId: "s5",
      serviceTitle: "Bridal Attire",
      status: "accepted",
      eventDate: "2026-06-12",
      eventLocation: "Rosewood Gardens",
      message: "Would like to book a fitting.",
      createdAt: new Date(Date.now() - 86400000 * 45),
      respondedAt: new Date(Date.now() - 86400000 * 40),
    },
    // User 2 bookings (another user)
    {
      id: "b5",
      userId: "user-2",
      serviceId: "s4",
      serviceTitle: "Seasonal Florist",
      status: "pending",
      eventDate: "2026-09-19",
      eventLocation: "Lakeside Estate",
      message: "Peony-heavy bouquets please.",
      createdAt: new Date(Date.now() - 86400000 * 3),
    },
    {
      id: "b6",
      userId: "user-2",
      serviceId: "s6",
      serviceTitle: "Ceremony Officiant",
      status: "accepted",
      eventDate: "2026-04-08",
      eventLocation: "City Hall",
      message: "Non-religious ceremony.",
      createdAt: new Date(Date.now() - 86400000 * 60),
      respondedAt: new Date(Date.now() - 86400000 * 55),
    },
    // User 3 bookings
    {
      id: "b7",
      userId: "user-3",
      serviceId: "s1",
      serviceTitle: "Elegant Garden Venue",
      status: "pending",
      eventDate: "2026-10-10",
      eventLocation: "Rosewood Gardens",
      message: "Interested in the garden pavilion.",
      createdAt: new Date(Date.now() - 86400000 * 10),
    },
    {
      id: "b8",
      userId: "user-3",
      serviceId: "s5",
      serviceTitle: "Bridal Attire",
      status: "accepted",
      eventDate: "2026-08-22",
      eventLocation: "Downtown Boutique",
      message: "Second fitting requested.",
      createdAt: new Date(Date.now() - 86400000 * 20),
      respondedAt: new Date(Date.now() - 86400000 * 18),
    },
  ];

  await collection.insertMany(bookings);
  console.log(`✅ Seeded ${bookings.length} sample bookings into MongoDB`);
}

/** Fetch booking statistics from the database */
export async function getBookingStats(userId?: string): Promise<BookingStats> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("bookings");

  // Build filter
  const filter = {} as Record<string, unknown>;

  // If userId is provided, filter by that user
  if (userId) {
    filter.userId = userId;
  }

  const total = await collection.countDocuments(filter);
  const pending = await collection.countDocuments({ ...filter, status: "pending" });
  const accepted = await collection.countDocuments({ ...filter, status: "accepted" });
  const rejected = await collection.countDocuments({ ...filter, status: "rejected" });

  return { total, pending, accepted, rejected };
}

/** Fetch a customer's bookings from the database */
export async function getUserBookings(userId: string): Promise<Booking[]> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("bookings");

  const bookings = await collection
    .find({ userId })
    .sort({ createdAt: -1 })
    .toArray();

  return bookings.map((b) => toBooking(b as Record<string, unknown>));
}

/** Fetch every booking addressed to a vendor */
export async function getVendorBookings(vendorId: string): Promise<Booking[]> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("bookings");

  const bookings = await collection
    .find({ vendorId })
    .sort({ createdAt: -1 })
    .toArray();

  return bookings.map((b) => toBooking(b as Record<string, unknown>));
}

/** Fetch a single booking by id */
export async function getBookingById(bookingId: string): Promise<Booking | null> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const booking = await db.collection("bookings").findOne({ id: bookingId });
  return booking ? toBooking(booking as Record<string, unknown>) : null;
}

/** Move a booking to accepted / rejected */
export async function updateBookingStatus(
  bookingId: string,
  status: "accepted" | "rejected"
): Promise<boolean> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const result = await db
    .collection("bookings")
    .updateOne(
      { id: bookingId },
      { $set: { status, respondedAt: new Date() } }
    );
  return result.matchedCount > 0;
}

/** Delete a booking (used when a customer cancels a pending request) */
export async function deleteBooking(bookingId: string): Promise<boolean> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const result = await db.collection("bookings").deleteOne({ id: bookingId });
  return result.deletedCount > 0;
}

/** Create a new booking with validation and duplicate check */
export async function createBooking(
  booking: {
    userId: string;
    serviceId: string;
    eventDate: string;
    eventLocation?: string;
    message?: string;
    serviceTitle?: string;
    serviceImage?: string;
    vendorId?: string;
    vendorName?: string;
    userName?: string;
    userImage?: string;
  },
  sessionUserId: string
): Promise<{ success: boolean; booking?: Booking; error?: string; alreadyBooked?: boolean }> {
  // Prevent duplicate booking: check if user already booked this service
  const existingBookings = await getUserBookings(sessionUserId);
  const alreadyBooked = existingBookings.some(
    (b) => b.serviceId === booking.serviceId && b.status !== "rejected"
  );

  if (alreadyBooked) {
    return { success: false, error: "You have already booked this service.", alreadyBooked: true };
  }

  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("bookings");

  const newBooking: Booking = {
    id: crypto.randomUUID(),
    userId: sessionUserId,
    serviceId: booking.serviceId,
    serviceTitle: booking.serviceTitle || "",
    serviceImage: booking.serviceImage,
    vendorId: booking.vendorId,
    vendorName: booking.vendorName,
    eventDate: booking.eventDate,
    eventLocation: booking.eventLocation || "",
    message: booking.message || "",
    userName: booking.userName,
    userImage: booking.userImage,
    status: "pending",
    createdAt: new Date(),
  };

  await collection.insertOne({ ...newBooking });

  return { success: true, booking: newBooking };
}
