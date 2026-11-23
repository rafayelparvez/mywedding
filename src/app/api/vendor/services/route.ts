import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { createService, deleteService, getVendorServices } from "@/lib/services";

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const services = await getVendorServices(session.user.id);

    return new Response(JSON.stringify({ services }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Vendor services API error:", err);
    return new Response(JSON.stringify({ error: "Failed to fetch services" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { searchParams } = new URL(request.url);
    const serviceId = searchParams.get("serviceId");

    if (!serviceId) {
      return new Response(JSON.stringify({ error: "Service ID is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Verify the service belongs to the signed-in vendor (admins may delete any).
    const owned = await getVendorServices(session.user.id);
    const isOwner = owned.some((service) => service.id === serviceId);

    if (!isOwner && session.user.role !== "admin") {
      return new Response(JSON.stringify({ error: "Service not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    const deleted = await deleteService(serviceId);

    if (!deleted) {
      return new Response(JSON.stringify({ error: "Failed to delete service" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Delete service API error:", err);
    return new Response(JSON.stringify({ error: "Failed to delete service" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (session.user.role !== "vendor" && session.user.role !== "admin") {
      return new Response(
        JSON.stringify({ error: "Only vendors can publish services" }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const data = await request.formData();
    const title = data.get("title") as string;
    const category = data.get("category") as string;
    const description = data.get("description") as string;
    const price = data.get("price") as string;

    // Validate required fields
    if (!title || !category || !description || !price) {
      return new Response(JSON.stringify({ error: "All required fields are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Keep the gallery as a real array; the first image doubles as the cover.
    const images = (data.getAll("images") as string[]).filter(
      (value) => typeof value === "string" && value.trim().length > 0
    );

    const vendorId = session.user.id;
    const vendorName = session.user.name || session.user.email || "Vendor";

    // Create the service with subscription limit enforcement and pending approval
    const result = await createService(
      {
        title,
        category,
        description,
        price,
        image: images[0] ?? "",
        images,
        vendorId,
        vendorName,
      },
      vendorId
    );

    if (!result.success) {
      return new Response(JSON.stringify({ error: result.error }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, service: result.service }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Create service API error:", err);
    return new Response(JSON.stringify({ error: "Failed to create service" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
