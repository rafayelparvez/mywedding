import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { createBooking } from "@/lib/bookings";
import { getServices } from "@/lib/services";

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
      return new Response(JSON.stringify({ error: "You must be signed in to book a service" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const data = await request.json();
    const { eventDate, eventLocation, message, serviceId } = data ?? {};

    // Validate required fields
    if (!eventDate) {
      return new Response(JSON.stringify({ error: "Event date is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!serviceId) {
      return new Response(JSON.stringify({ error: "Service ID is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Fetch service to get vendor ID, title, and vendor name
    const services = await getServices(100);
    const service = services.find((s) => s.id === serviceId);

    if (!service) {
      return new Response(JSON.stringify({ error: "Service not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (service.vendorId && service.vendorId === session.user.id) {
      return new Response(
        JSON.stringify({ error: "You cannot book your own service" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Create the booking - status defaults to "pending"
    const result = await createBooking(
      {
        userId: session.user.id,
        serviceId,
        eventDate,
        eventLocation: eventLocation || "",
        message: message || "",
        serviceTitle: service.title,
        serviceImage: service.image,
        vendorId: service.vendorId,
        vendorName: service.vendorName,
        userName: session.user.name || undefined,
        userImage: session.user.image || undefined,
      },
      session.user.id
    );

    if (!result.success) {
      if (result.alreadyBooked) {
        return new Response(JSON.stringify({ error: result.error }), {
          status: 409, // Conflict - already booked
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: result.error }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, booking: result.booking }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Create booking API error:", err);
    return new Response(JSON.stringify({ error: "Failed to create booking" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
