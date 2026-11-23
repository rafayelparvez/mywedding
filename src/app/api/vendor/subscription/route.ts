import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getVendorPlan } from "@/lib/services";

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const plan = await getVendorPlan(session.user.id);
    const isPremium = plan === "premium";

    const subscription = {
      plan: isPremium ? "Pro" : "Basic",
      status: "active",
      price: isPremium ? "$79/month" : "$29/month",
      features: isPremium
        ? ["Up to 20 services", "Accepted booking requests", "Advanced analytics"]
        : ["Up to 5 services", "Pending booking requests", "Basic analytics"],
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };

    return new Response(JSON.stringify({ subscription }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Vendor subscription API error:", err);
    return new Response(JSON.stringify({ error: "Failed to fetch subscription" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
