import { initializeServices, getServices, type Service } from "@/lib/services";

const SORT_OPTIONS = ["newest", "price-low", "price-high"] as const;

function priceValue(price: string): number {
  return parseInt(price.replace(/[^\d]/g, "") || "0", 10);
}

export async function GET(request: Request) {
  try {
    // Ensure services are initialized and seeded into DB
    await initializeServices();

    const { searchParams } = new URL(request.url);

    const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);
    const sortParam = searchParams.get("sort") ?? "newest";
    const sortBy = (SORT_OPTIONS as readonly string[]).includes(sortParam)
      ? (sortParam as (typeof SORT_OPTIONS)[number])
      : "newest";
    const category = (searchParams.get("category") ?? "all").trim().toLowerCase();
    const search = (searchParams.get("search") ?? "").trim().toLowerCase();

    const services = await getServices(100);

    const filtered = services.filter((service: Service) => {
      const matchesCategory =
        category === "" ||
        category === "all" ||
        service.category.toLowerCase() === category;

      if (!matchesCategory) return false;
      if (!search) return true;

      return [service.title, service.description, service.category, service.vendorName]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search));
    });

    filtered.sort((a: Service, b: Service) => {
      switch (sortBy) {
        case "price-low":
          return priceValue(a.price) - priceValue(b.price);
        case "price-high":
          return priceValue(b.price) - priceValue(a.price);
        case "newest":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return new Response(
      JSON.stringify({ services: filtered.slice(0, limit), total: filtered.length }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("API services error:", err);
    return new Response(JSON.stringify({ error: "Failed to fetch services" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
