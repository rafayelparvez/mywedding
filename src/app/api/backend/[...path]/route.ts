/**
 * Same-origin transport proxy to the Express backend.
 *
 * Browser calls go to `/api/backend/*` on this Next.js server instead of
 * directly to NEXT_PUBLIC_API_URL. That keeps browser origin/port/CORS and
 * mixed-content rules out of the picture while preserving the Bearer JWT
 * authentication handled by the backend. No business logic lives here.
 */

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const FORWARDED_REQUEST_HEADERS = [
  "authorization",
  "content-type",
  "accept",
  "accept-language",
] as const;

const FORWARDED_RESPONSE_HEADERS = [
  "retry-after",
  "ratelimit-limit",
  "ratelimit-remaining",
  "ratelimit-reset",
] as const;

async function proxyBackend(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  const { path } = await context.params;
  const incomingUrl = new URL(request.url);
  const targetUrl = `${API_BASE_URL}/${path
    .map((segment) => encodeURIComponent(segment))
    .join("/")}${incomingUrl.search}`;

  const method = request.method.toUpperCase();
  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  let body: ArrayBuffer | undefined;
  if (method !== "GET" && method !== "HEAD") {
    const buffer = await request.arrayBuffer();
    if (buffer.byteLength > 0) body = buffer;
  }

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) responseHeaders.set("content-type", contentType);
    for (const name of FORWARDED_RESPONSE_HEADERS) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }

    if (method === "HEAD" || upstream.status === 204 || upstream.status === 304) {
      return new Response(null, {
        status: upstream.status,
        headers: responseHeaders,
      });
    }

    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return new Response(
      JSON.stringify({
        error: {
          status: 502,
          message:
            "Unable to reach the MyWedding API server. Please make sure it is running and try again.",
        },
      }),
      {
        status: 502,
        headers: { "content-type": "application/json" },
      }
    );
  }
}

export {
  proxyBackend as GET,
  proxyBackend as POST,
  proxyBackend as PUT,
  proxyBackend as PATCH,
  proxyBackend as DELETE,
  proxyBackend as HEAD,
};
