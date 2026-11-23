import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getVendorBookings, updateBookingStatus } from "@/lib/bookings";

async function requireVendor() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Unauthorized", status: 401 as const };
  if (session.user.role !== "vendor" && session.user.role !== "admin") {
    return { error: "Only vendors can access booking requests", status: 403 as const };
  }
  return { session };
}

export async function GET() {
  try {
    const authResult = await requireVendor();
    if ("error" in authResult) {
      return new Response(JSON.stringify({ error: authResult.error }), {
        status: authResult.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const bookings = await getVendorBookings(authResult.session.user.id);
    const pending = bookings.filter((booking) => booking.status === "pending");

    return new Response(JSON.stringify({ bookings: pending, all: bookings }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Vendor booking requests API error:", err);
    return new Response(JSON.stringify({ error: "Failed to fetch booking requests" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function POST(request: Request) {
  try {
    const authResult = await requireVendor();
    if ("error" in authResult) {
      return new Response(JSON.stringify({ error: authResult.error }), {
        status: authResult.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Accept the action from the query string or the JSON body so both
    // call styles work.
    const { searchParams } = new URL(request.url);
    let action = searchParams.get("action");
    let bookingId = searchParams.get("bookingId");

    if (!action || !bookingId) {
      const body = await request.json().catch(() => ({}));
      action = action ?? (body?.action as string | null);
      bookingId = bookingId ?? (body?.bookingId as string | null);
    }

    if (!bookingId) {
      return new Response(JSON.stringify({ error: "Booking ID is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (action !== "accept" && action !== "reject") {
      return new Response(
        JSON.stringify({ error: "Invalid action. Use 'accept' or 'reject'." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const bookings = await getVendorBookings(authResult.session.user.id);
    const booking = bookings.find((b) => b.id === bookingId);

    if (!booking) {
      return new Response(JSON.stringify({ error: "Booking not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (booking.status !== "pending") {
      return new Response(
        JSON.stringify({ error: "Only pending bookings can be processed" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const updated = await updateBookingStatus(
      bookingId,
      action === "accept" ? "accepted" : "rejected"
    );

    if (!updated) {
      return new Response(JSON.stringify({ error: "Failed to process booking request" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Process booking request error:", err);
    return new Response(JSON.stringify({ error: "Failed to process booking request" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
