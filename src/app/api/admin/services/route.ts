import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getAllServices, updateServiceFlags } from "@/lib/services";

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== "admin") return null;
  return session;
}

export async function GET() {
  try {
    const session = await requireAdmin();

    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const services = await getAllServices();

    return new Response(JSON.stringify({ services }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Admin services error:", err);
    return new Response(JSON.stringify({ error: "Failed to fetch services" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireAdmin();

    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const body = await request.json();
    const serviceId = typeof body?.serviceId === "string" ? body.serviceId : "";
    const approved = typeof body?.approved === "boolean" ? body.approved : undefined;
    const active = typeof body?.active === "boolean" ? body.active : undefined;

    if (!serviceId) {
      return new Response(JSON.stringify({ error: "Service ID is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (approved === undefined && active === undefined) {
      return new Response(JSON.stringify({ error: "Nothing to update" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const updated = await updateServiceFlags(serviceId, { approved, active });

    if (!updated) {
      return new Response(JSON.stringify({ error: "Service not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Admin update service error:", err);
    return new Response(JSON.stringify({ error: "Failed to update service" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
