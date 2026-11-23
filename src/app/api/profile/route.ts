import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/**
 * Update the signed-in user's profile through better-auth.
 *
 * We deliberately route through `auth.api.updateUser` instead of writing to
 * MongoDB directly so the built-in guards still apply (`role` and
 * `subscriptionPlan` are `input: false` and therefore cannot be escalated
 * from this endpoint).
 */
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
      JSON.stringify({
        success: true,
        message: "Profile updated",
        user: result,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Update profile error:", err);
    return new Response(JSON.stringify({ error: "Failed to update profile" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
