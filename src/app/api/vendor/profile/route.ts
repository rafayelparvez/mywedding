import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/** Update a vendor's profile. Mirrors `/api/profile` but requires the vendor role. */
export async function POST(request: Request) {
  try {
    const requestHeaders = await headers();
    const session = await auth.api.getSession({ headers: requestHeaders });

    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (session.user.role !== "vendor" && session.user.role !== "admin") {
      return new Response(
        JSON.stringify({ error: "Only vendors can update a vendor profile" }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const image = body?.image as string | undefined;

    if (!name) {
      return new Response(JSON.stringify({ error: "Name is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const result = await auth.api.updateUser({
      body: {
        name,
        ...(image ? { image } : {}),
      },
      headers: requestHeaders,
    });

    return new Response(
      JSON.stringify({ success: true, message: "Profile updated", user: result }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Update vendor profile error:", err);
    return new Response(JSON.stringify({ error: "Failed to update profile" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
