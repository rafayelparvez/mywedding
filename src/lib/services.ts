import { MongoClient, ObjectId } from "mongodb";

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

/** Service interface */
export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  price: string;
  image: string; // first image: data URL or path
  images?: string[]; // full gallery
  approved: boolean;
  active: boolean;
  createdAt: Date;
  vendorId?: string;
  vendorName?: string;
  location?: string;
}

/**
 * Normalize the stored image fields into a gallery.
 *
 * Data URLs contain commas (`data:image/jpeg;base64,...`), so legacy rows that
 * joined several images with `", "` must only be split on comma-followed-by-
 * whitespace. New rows store a real array in `images`.
 */
export function normalizeImages(image?: unknown, images?: unknown): string[] {
  if (Array.isArray(images)) {
    const list = images
      .filter((value): value is string => typeof value === "string")
      .map((value) => value.trim())
      .filter(Boolean);
    if (list.length > 0) return list;
  }

  if (typeof image === "string" && image.trim()) {
    return image
      .split(/,\s+/)
      .map((value) => value.trim())
      .filter(Boolean);
  }

  return [];
}

/**
 * Map a raw Mongo `services` document onto the public Service shape.
 *
 * The collection validator uses `serviceName`, a numeric `price` and a
 * `status` enum, while the UI uses `title`, a display price string and
 * `approved`/`active` booleans. Keep the mapping in one place so every read
 * path tolerates both shapes.
 */
function toService(raw: Record<string, unknown>): Service {
  const images = normalizeImages(raw.image, raw.images);
  const status = typeof raw.status === "string" ? raw.status : undefined;
  const approved =
    typeof raw.approved === "boolean" ? raw.approved : status === "active";
  const active =
    typeof raw.active === "boolean" ? raw.active : status === "active";
  const price =
    raw.priceLabel !== undefined && raw.priceLabel !== null && String(raw.priceLabel).trim()
      ? String(raw.priceLabel)
      : raw.price !== undefined && raw.price !== null
        ? String(raw.price)
        : "";

  return {
    id: String(raw._id ?? raw.id ?? ""),
    title: String(raw.serviceName ?? raw.title ?? ""),
    description: String(raw.description ?? ""),
    category: String(raw.category ?? ""),
    price,
    image: images[0] ?? "",
    images,
    approved,
    active,
    createdAt:
      raw.createdAt instanceof Date
        ? raw.createdAt
        : new Date(String(raw.createdAt ?? Date.now())),
    vendorId: raw.vendorId ? String(raw.vendorId) : undefined,
    vendorName: raw.vendorName ? String(raw.vendorName) : undefined,
    location: raw.location ? String(raw.location) : undefined,
  };
}

/** Parse a human price ("$2,500") into the numeric price required by Mongo. */
export function parsePriceAmount(value: string): number | null {
  const cleaned = value.replace(/,/g, "").replace(/[^\d.]/g, "").trim();
  if (!cleaned || !/\d/.test(cleaned)) return null;
  const amount = Number(cleaned);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100) / 100;
}

/** Service categories reflected in the UI palette */
export const SERVICE_CATEGORIES = {
  venue: "Venue",
  photography: "Photography",
  catering: "Catering",
  florist: "Florist",
  attire: "Attire",
  officiant: "Officiant",
} as const;

/** Get the vendor's subscription plan from their user document */
export async function getVendorPlan(vendorId: string): Promise<"free" | "premium"> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  // Better Auth stores its documents in the singular `user` collection.
  // Fall back to `users` so older/manual databases keep working.
  const user =
    (await db.collection("user").findOne({ id: vendorId })) ??
    (await db.collection("users").findOne({ id: vendorId }));
  if (user?.subscriptionPlan === "premium") {
    return "premium";
  }
  // Default to free for vendors
  return "free";
}

/** Count active (approved + active) services for a vendor */
async function countVendorActiveServices(vendorId: string): Promise<number> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("services");
  const count = await collection.countDocuments({ vendorId, active: true, approved: true });
  return count;
}

/** Check if vendor can publish another service based on their plan */
async function canVendorPublishService(vendorId: string): Promise<{ allowed: boolean; reason?: string }> {
  const plan = await getVendorPlan(vendorId);
  const activeCount = await countVendorActiveServices(vendorId);

  if (plan === "premium") {
    return { allowed: true };
  }

  // Free vendors: max 3 active services
  if (activeCount >= 3) {
    return { allowed: false, reason: "Free vendors can have a maximum of 3 active services. Upgrade to premium for unlimited." };
  }

  return { allowed: true };
}

/** Initialize MongoDB connection and seed services if needed */
export async function initializeServices() {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("services");

  // Seed sample services if collection is empty
  const existingCount = await collection.countDocuments({});
  if (existingCount === 0) {
    const services = [
      {
        serviceName: "Elegant Garden Venue",
        description: "Beautiful outdoor wedding venue with garden scenery and indoor backup options.",
        category: "venue",
        price: 5500,
        priceLabel: "$5,500",
        location: "Rosewood Gardens",
        images: ["/images/bg-1.avif"],
        vendorId: "seed-mywedding",
        vendorName: "MyWedding Curated",
        approved: true,
        active: true,
        status: "active",
        createdAt: new Date(),
      },
      {
        serviceName: "Classic Photography",
        description: "Timeless wedding photography and videography capturing every moment.",
        category: "photography",
        price: 2800,
        priceLabel: "$2,800",
        location: "Greater Metro Area",
        images: ["/images/bg-2.png"],
        vendorId: "seed-mywedding",
        vendorName: "MyWedding Curated",
        approved: true,
        active: true,
        status: "active",
        createdAt: new Date(),
      },
      {
        serviceName: "Gourmet Catering",
        description: "Custom wedding menus with local, seasonal ingredients and dietary accommodations.",
        category: "catering",
        price: 8200,
        priceLabel: "$8,200",
        location: "Harbour Hall",
        images: ["/images/bg-1.avif"],
        vendorId: "seed-mywedding",
        vendorName: "MyWedding Curated",
        approved: true,
        active: true,
        status: "active",
        createdAt: new Date(),
      },
      {
        serviceName: "Seasonal Florist",
        description: "Hand-tied bouquets and centerpieces using fresh seasonal blooms.",
        category: "florist",
        price: 1800,
        priceLabel: "$1,800",
        location: "Lakeside Estate",
        images: ["/images/bg-2.png"],
        vendorId: "seed-mywedding",
        vendorName: "MyWedding Curated",
        approved: true,
        active: true,
        status: "active",
        createdAt: new Date(),
      },
      {
        serviceName: "Bridal Attire",
        description: "Wedding dresses and tuxedo rental with alteration services.",
        category: "attire",
        price: 1600,
        priceLabel: "$1,600",
        location: "Downtown Boutique",
        images: ["/images/bg-1.avif"],
        vendorId: "seed-mywedding",
        vendorName: "MyWedding Curated",
        approved: true,
        active: true,
        status: "active",
        createdAt: new Date(),
      },
      {
        serviceName: "Ceremony Officiant",
        description: "Personalized wedding ceremony officiation for all faiths and traditions.",
        category: "officiant",
        price: 650,
        priceLabel: "$650",
        location: "City Hall",
        images: ["/images/bg-2.png"],
        vendorId: "seed-mywedding",
        vendorName: "MyWedding Curated",
        approved: true,
        active: true,
        status: "active",
        createdAt: new Date(),
      },
      {
        serviceName: "Luxury Transportation",
        description: "Classic and modern wedding day transportation in premium vehicles.",
        category: "venue",
        price: 1200,
        priceLabel: "$1,200",
        location: "Greater Metro Area",
        images: ["/images/bg-1.avif"],
        vendorId: "seed-mywedding",
        vendorName: "MyWedding Curated",
        approved: true,
        active: true,
        status: "active",
        createdAt: new Date(),
      },
      {
        serviceName: "Wedding Planner",
        description: "Full-service wedding planning and day-of coordination.",
        category: "venue",
        price: 3500,
        priceLabel: "$3,500",
        location: "Greater Metro Area",
        images: ["/images/bg-2.png"],
        vendorId: "seed-mywedding",
        vendorName: "MyWedding Curated",
        approved: true,
        active: true,
        status: "active",
        createdAt: new Date(),
      },
    ];

    await collection.insertMany(services);
    console.log(`✅ Seeded ${services.length} sample services into MongoDB`);
  }
}

/** Fetch approved & active services from MongoDB */
export async function getServices(limit = 6) {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("services");

  const raw = await collection
    .find({ approved: true, active: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return raw.map((service) => toService(service as Record<string, unknown>));
}

/** Fetch every service for one vendor, including pending ones */
export async function getVendorServices(vendorId: string): Promise<Service[]> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("services");

  const raw = await collection
    .find({ vendorId })
    .sort({ createdAt: -1 })
    .toArray();

  return raw.map((service) => toService(service as Record<string, unknown>));
}

/** Fetch every service regardless of approval state (admin view) */
export async function getAllServices(): Promise<Service[]> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("services");

  const raw = await collection.find({}).sort({ createdAt: -1 }).toArray();

  return raw.map((service) => toService(service as Record<string, unknown>));
}

/** Approve, publish, or deactivate a service (admin / vendor actions) */
export async function updateServiceFlags(
  serviceId: string,
  flags: { approved?: boolean; active?: boolean }
): Promise<boolean> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("services");

  const _id = toObjectId(serviceId);
  if (!_id) return false;

  const current = await collection.findOne({ _id });
  if (!current) return false;

  const currentApproved =
    typeof current.approved === "boolean"
      ? current.approved
      : current.status === "active";
  const currentActive =
    typeof current.active === "boolean"
      ? current.active
      : current.status === "active";

  const approved = flags.approved ?? currentApproved;
  const active = flags.active ?? currentActive;
  const status: "pending" | "active" | "inactive" = !approved
    ? "pending"
    : active
      ? "active"
      : "inactive";

  const result = await collection.updateOne(
    { _id },
    { $set: { approved, active, status } }
  );
  return result.matchedCount > 0;
}

/** Delete a service by its public id */
export async function deleteService(serviceId: string): Promise<boolean> {
  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const _id = toObjectId(serviceId);
  if (!_id) return false;
  const result = await db.collection("services").deleteOne({ _id });
  return result.deletedCount > 0;
}

function toObjectId(value: string): ObjectId | null {
  try {
    return /^[a-f\d]{24}$/i.test(value) ? new ObjectId(value) : null;
  } catch {
    return null;
  }
}

/** Create a new service with subscription limit enforcement and pending approval */
export async function createService(
  service: {
    title: string;
    category: string;
    description: string;
    price: string;
    image: string;
    images?: string[];
    location?: string;
    vendorId: string;
    vendorName: string;
  },
  vendorId: string
): Promise<{ success: boolean; service?: Service; error?: string }> {
  const title = service.title.trim();
  const category = service.category.trim();
  const description = service.description.trim();
  const priceLabel = service.price.trim();

  if (!title || !category || !description) {
    return {
      success: false,
      error: "Service name, category and description are required.",
    };
  }

  const price = parsePriceAmount(priceLabel);
  if (price === null) {
    return {
      success: false,
      error: "Enter a valid price, for example 2500 or $2,500.",
    };
  }

  // Check subscription limits
  const canPublish = await canVendorPublishService(vendorId);
  if (!canPublish.allowed) {
    return { success: false, error: canPublish.reason! };
  }

  const mongo = ensureClient();
  await mongo.connect();
  const db = mongo.db("mywedding");
  const collection = db.collection("services");

  const gallery = normalizeImages(service.image, service.images);

  // Match the `services` collection validator: `serviceName`, numeric `price`,
  // a `status` enum and `vendorId` are required. The display label is stored
  // separately so the UI can keep the vendor's formatting.
  const document = {
    serviceName: title,
    category,
    description,
    price,
    priceLabel,
    location: service.location?.trim() ?? "",
    images: gallery,
    approved: false, // New services start as Pending approval
    active: false, // Inactive until approved
    status: "pending" as const,
    createdAt: new Date(),
    vendorId: service.vendorId || vendorId,
    vendorName: service.vendorName,
  };

  // The public id is the Mongo `_id`, so detail and admin routes resolve it.
  const { insertedId } = await collection.insertOne(document);

  return {
    success: true,
    service: toService({ ...document, _id: insertedId }),
  };
}