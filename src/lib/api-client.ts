/**
 * Centralized client for the MyWedding Express backend.
 *
 * Every authenticated request attaches a short-lived Better Auth JWT as a
 * Bearer token (minted by GET /api/auth/token on this app from the session
 * cookie). The session cookie / cookie-cache JWT is never sent as a Bearer
 * token. FormData bodies are passed through without a manual Content-Type so
 * the browser generates the multipart boundary.
 */

/**
 * Browser requests go through the same-origin Next.js transport proxy at
 * `/api/backend/*` (see `src/app/api/backend/[...path]/route.ts`), which
 * forwards to the Express backend at `NEXT_PUBLIC_API_URL`. This avoids
 * browser CORS/origin mismatches and works from 127.0.0.1, other ports, or
 * deployed domains without changing backend CORS settings.
 */
const API_BASE_URL = "/api/backend";

export class ApiError extends Error {
  readonly status: number;
  readonly data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function getApiErrorMessage(error: unknown, fallback = "Request failed"): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/* -------------------------------------------------------------------------- */
/* JWT token cache (same-origin Better Auth endpoint)                         */
/* -------------------------------------------------------------------------- */

type CachedToken = { token: string; expiresAt: number };

let cachedToken: CachedToken | null = null;
let tokenRequest: Promise<string | null> | null = null;

function readJwtExpiry(token: string): number {
  try {
    const payload = token.split(".")[1];
    if (!payload) return 0;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decoded = JSON.parse(atob(padded)) as { exp?: number };
    return typeof decoded.exp === "number" ? decoded.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

async function requestFreshToken(): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json().catch(() => null)) as { token?: unknown } | null;
    if (!data || typeof data.token !== "string" || !data.token) return null;

    const expiry = readJwtExpiry(data.token);
    cachedToken = {
      token: data.token,
      expiresAt: expiry > 0 ? expiry : Date.now() + 5 * 60 * 1000,
    };
    return data.token;
  } catch {
    return null;
  }
}

/** Returns a valid Bearer JWT for backend calls, or null if unauthenticated. */
export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt - 30_000 > Date.now()) {
    return cachedToken.token;
  }
  if (!tokenRequest) {
    tokenRequest = requestFreshToken().finally(() => {
      tokenRequest = null;
    });
  }
  return tokenRequest;
}

export function clearAuthToken(): void {
  cachedToken = null;
}

/* -------------------------------------------------------------------------- */
/* Raw backend types                                                          */
/* -------------------------------------------------------------------------- */

export type ServiceLifecycleStatus = "pending" | "active" | "inactive";
export type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";
export type TransactionStatus = "pending" | "succeeded" | "failed" | "refunded";

export interface RawService {
  _id?: string;
  id?: string;
  vendorId?: string;
  serviceName?: string;
  title?: string;
  category?: string;
  description?: string;
  price?: number | string;
  priceLabel?: string;
  location?: string;
  image?: string;
  images?: string[];
  approved?: boolean;
  active?: boolean;
  status?: ServiceLifecycleStatus | string;
  vendorName?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface RawBooking {
  _id?: string;
  id?: string;
  serviceId?: string;
  vendorId?: string;
  customerId?: string;
  userId?: string;
  eventDate?: string;
  eventLocation?: string;
  message?: string;
  status?: BookingStatus | string;
  createdAt?: string;
  respondedAt?: string;
  serviceTitle?: string;
  serviceImage?: string;
  vendorName?: string;
  userName?: string;
  userImage?: string;
  eventLocationName?: string;
  [key: string]: unknown;
}

export interface RawUser {
  id?: string;
  _id?: string;
  name?: string | null;
  email?: string | null;
  role?: string;
  image?: string | null;
  emailVerified?: boolean;
  isBlocked?: boolean;
  businessName?: string | null;
  subscriptionPlan?: string;
  subscriptionExpiresAt?: string | Date | null;
  createdAt?: string | Date;
  [key: string]: unknown;
}

export interface RawTransaction {
  _id?: string;
  id?: string;
  vendorId?: string;
  plan?: string;
  amount?: number;
  currency?: string;
  stripeSessionId?: string;
  stripeSubscriptionId?: string | null;
  status?: TransactionStatus | string;
  createdAt?: string;
  vendor?: { id?: string; name?: string | null; email?: string | null } | null;
  [key: string]: unknown;
}

export interface Plan {
  id: "premium" | "business" | "enterprise" | string;
  name: string;
  amount: number;
  currency: string;
  interval: string;
  priceLabel: string;
  maxActiveServices: number | null;
  features: string[];
}

export interface Subscription {
  plan: string;
  status: string;
  premium: boolean;
  expiresAt: string | null;
  maxActiveServices: number | null;
  renewsAt?: string | null;
}

export interface CustomerDashboard {
  stats: {
    totalBookings: number;
    pendingBookings: number;
    acceptedBookings: number;
    rejectedBookings: number;
    cancelledBookings: number;
    rejectedOrCancelledBookings: number;
  };
  recentBookings: RawBooking[];
}

export interface VendorDashboard {
  stats: {
    totalServices: number;
    activeServices: number;
    pendingApprovalServices: number;
    inactiveServices: number;
    totalBookings: number;
    pendingBookings: number;
    acceptedBookings: number;
    rejectedBookings: number;
    cancelledBookings: number;
  };
  subscription: Subscription;
  recentBookings: RawBooking[];
}

export interface AdminDashboard {
  stats: {
    totalUsers: number;
    totalCustomers: number;
    totalVendors: number;
    blockedUsers: number;
    totalServices: number;
    pendingServiceApprovals: number;
    activeServices: number;
    totalBookings: number;
    pendingBookings: number;
    acceptedBookings: number;
    rejectedBookings: number;
    cancelledBookings: number;
    totalTransactions: number;
    transactionStats: Record<TransactionStatus, number>;
    succeededTransactionAmount: number;
    currency: string;
  };
  recent: {
    users: RawUser[];
    services: RawService[];
    bookings: RawBooking[];
    transactions: RawTransaction[];
  };
}

/* -------------------------------------------------------------------------- */
/* Core request helper                                                        */
/* -------------------------------------------------------------------------- */

export interface ApiRequestOptions {
  method?: string;
  /** Plain object (serialized as JSON) or FormData (sent as-is). */
  body?: unknown;
  /** Set false for public endpoints that do not need a Bearer token. */
  auth?: boolean;
  signal?: AbortSignal;
  headers?: HeadersInit;
}

function buildUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function buildQuery(params?: Record<string, string | number | boolean | undefined | null>): string {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

async function reportBlockedAccount(): Promise<void> {
  clearAuthToken();
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/auth/sign-out", {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Best effort: clearing the local token cache still prevents further calls.
  }
  const { pathname } = window.location;
  if (pathname !== "/login" && pathname !== "/register") {
    window.location.replace("/login?blocked=1");
  }
}

async function rawRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, signal, headers: extraHeaders } = options;
  const url = buildUrl(path);

  const execute = async (forceRefresh: boolean): Promise<Response> => {
    const headers = new Headers(extraHeaders);
    let payload: BodyInit | undefined;

    if (body instanceof FormData) {
      // Let the browser set multipart/form-data + boundary.
      payload = body;
    } else if (body !== undefined) {
      if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
      payload = JSON.stringify(body);
    }

    if (auth) {
      const token = await getAuthToken(forceRefresh);
      if (!token) {
        throw new ApiError("Please sign in to continue.", 401);
      }
      headers.set("Authorization", `Bearer ${token}`);
    }

    try {
      return await fetch(url, {
        method,
        headers,
        body: payload,
        signal,
        credentials: "omit",
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      throw new ApiError(
        "Unable to reach the MyWedding API server. Please make sure it is running and try again.",
        0
      );
    }
  };

  let response = await execute(false);

  // Expired/invalid cached JWT: refresh once and retry.
  if (response.status === 401 && auth) {
    clearAuthToken();
    const token = await getAuthToken(true);
    if (token) response = await execute(true);
  }

  let data: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const errorEnvelope = (data as { error?: unknown } | null)?.error;
    const message =
      (typeof errorEnvelope === "object" &&
        errorEnvelope !== null &&
        typeof (errorEnvelope as { message?: unknown }).message === "string" &&
        (errorEnvelope as { message: string }).message) ||
      (typeof errorEnvelope === "string" ? errorEnvelope : "") ||
      (data as { message?: string } | null)?.message ||
      `Request failed (${response.status})`;

    if (response.status === 401 && auth && /blocked/i.test(message)) {
      await reportBlockedAccount();
    }

    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

/* -------------------------------------------------------------------------- */
/* Endpoint helpers                                                           */
/* -------------------------------------------------------------------------- */

export interface ServiceListParams {
  search?: string;
  category?: string;
  location?: string;
  sortBy?: "price" | "createdAt";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export interface AdminServiceListParams extends ServiceListParams {
  status?: ServiceLifecycleStatus;
  approved?: boolean;
}

export interface AdminUserListParams {
  search?: string;
  role?: string;
  limit?: number;
  offset?: number;
  sortBy?: "createdAt" | "email" | "name" | "id";
  sortOrder?: "asc" | "desc";
}

export interface AdminTransactionListParams {
  status?: TransactionStatus;
  vendorId?: string;
  limit?: number;
  offset?: number;
  sortBy?: "createdAt" | "amount";
  sortOrder?: "asc" | "desc";
}

export interface TransactionListParams {
  status?: TransactionStatus;
  limit?: number;
  offset?: number;
}

export const api = {
  health: () => rawRequest<{ status: string }>("/health", { auth: false }),

  me: () =>
    rawRequest<{
      id: string;
      email: string;
      name: string;
      role: string;
      image: string | null;
      emailVerified: boolean;
    }>("/api/me"),

  services: {
    list: (params?: ServiceListParams) =>
      rawRequest<{ services: RawService[]; total: number }>(
        `/api/services${buildQuery(params as Record<string, string | number | undefined>)}`,
        { auth: false }
      ),
    get: (id: string) =>
      rawRequest<RawService>(`/api/services/${encodeURIComponent(id)}`, { auth: false }),
    images: (id: string) =>
      rawRequest<{ images: string[] }>(`/api/services/${encodeURIComponent(id)}/images`),
  },

  bookings: {
    create: (data: {
      serviceId: string;
      eventDate: string;
      eventLocation?: string;
      message?: string;
    }) =>
      rawRequest<RawBooking>("/api/bookings", { method: "POST", body: data }),
    list: (params?: { status?: BookingStatus }) =>
      rawRequest<{ bookings: RawBooking[] }>(
        `/api/bookings${buildQuery(params as Record<string, string | undefined>)}`
      ),
    get: (id: string) =>
      rawRequest<RawBooking>(`/api/bookings/${encodeURIComponent(id)}`),
    cancel: (id: string) =>
      rawRequest<RawBooking>(`/api/bookings/${encodeURIComponent(id)}/cancel`, {
        method: "PATCH",
      }),
  },

  vendor: {
    services: {
      list: () => rawRequest<{ services: RawService[] }>("/api/vendor/services"),
      create: (data: {
        serviceName: string;
        category: string;
        description: string;
        price: number;
        location?: string;
        images?: string[];
      }) => rawRequest<RawService>("/api/services", { method: "POST", body: data }),
      update: (
        id: string,
        data: {
          serviceName?: string;
          category?: string;
          description?: string;
          price?: number;
          location?: string;
          images?: string[];
        }
      ) =>
        rawRequest<RawService>(`/api/services/${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: data,
        }),
      remove: (id: string) =>
        rawRequest<{ ok: boolean; id: string }>(
          `/api/services/${encodeURIComponent(id)}`,
          { method: "DELETE" }
        ),
      publish: (id: string) =>
        rawRequest<RawService>(`/api/services/${encodeURIComponent(id)}/publish`, {
          method: "POST",
        }),
      unpublish: (id: string) =>
        rawRequest<RawService>(`/api/services/${encodeURIComponent(id)}/unpublish`, {
          method: "POST",
        }),
      uploadImage: (id: string, file: File) => {
        const formData = new FormData();
        formData.append("image", file);
        return rawRequest<{ image: string; service: RawService }>(
          `/api/services/${encodeURIComponent(id)}/image`,
          { method: "POST", body: formData }
        );
      },
    },
    bookings: {
      list: (status: "all" | BookingStatus = "all") =>
        rawRequest<{ bookings: RawBooking[] }>(
          `/api/bookings/vendor${buildQuery({ status })}`
        ),
      accept: (id: string) =>
        rawRequest<RawBooking>(`/api/bookings/${encodeURIComponent(id)}/accept`, {
          method: "PATCH",
        }),
      reject: (id: string) =>
        rawRequest<RawBooking>(`/api/bookings/${encodeURIComponent(id)}/reject`, {
          method: "PATCH",
        }),
    },
  },

  plans: {
    list: () => rawRequest<{ plans: Plan[] }>("/api/plans", { auth: false }),
  },

  subscription: {
    get: () => rawRequest<{ subscription: Subscription }>("/api/subscription"),
    cancel: () =>
      rawRequest<{
        ok: boolean;
        cancelAtPeriodEnd: boolean;
        subscription: Subscription;
      }>("/api/subscription/cancel", { method: "POST" }),
  },

  payments: {
    checkout: (plan: string) =>
      rawRequest<{ url: string; sessionId: string }>("/api/payments/checkout", {
        method: "POST",
        body: { plan },
      }),
    transactions: (params?: TransactionListParams) =>
      rawRequest<{ transactions: RawTransaction[]; total: number }>(
        `/api/payments/transactions${buildQuery(
          params as Record<string, string | number | undefined>
        )}`
      ),
  },

  upload: {
    image: (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      return rawRequest<{ url: string }>("/api/upload/image", {
        method: "POST",
        body: formData,
      });
    },
  },

  profile: {
    get: () => rawRequest<RawUser>("/api/profile"),
    update: (name: string) =>
      rawRequest<RawUser>("/api/profile", { method: "PATCH", body: { name } }),
    updateImage: (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      return rawRequest<RawUser>("/api/profile/image", {
        method: "PATCH",
        body: formData,
      });
    },
  },

  dashboards: {
    customer: () => rawRequest<CustomerDashboard>("/api/dashboard/customer"),
    vendor: () => rawRequest<VendorDashboard>("/api/dashboard/vendor"),
    admin: () => rawRequest<AdminDashboard>("/api/dashboard/admin"),
  },

  admin: {
    services: {
      list: (params?: AdminServiceListParams) =>
        rawRequest<{ services: RawService[]; total: number }>(
          `/api/admin/services${buildQuery(
            params as Record<string, string | number | boolean | undefined>
          )}`
        ),
      approve: (id: string) =>
        rawRequest<RawService>(
          `/api/admin/services/${encodeURIComponent(id)}/approve`,
          { method: "POST" }
        ),
      reject: (id: string) =>
        rawRequest<RawService>(
          `/api/admin/services/${encodeURIComponent(id)}/reject`,
          { method: "POST" }
        ),
      setStatus: (id: string, status: "active" | "inactive") =>
        rawRequest<RawService>(
          `/api/admin/services/${encodeURIComponent(id)}/status`,
          { method: "PATCH", body: { status } }
        ),
      remove: (id: string) =>
        rawRequest<{ ok: boolean; id: string }>(
          `/api/admin/services/${encodeURIComponent(id)}`,
          { method: "DELETE" }
        ),
    },
    users: {
      list: (params?: AdminUserListParams) =>
        rawRequest<{ users: RawUser[]; total: number }>(
          `/api/admin/users${buildQuery(
            params as Record<string, string | number | undefined>
          )}`
        ),
      get: (id: string) =>
        rawRequest<RawUser>(`/api/admin/users/${encodeURIComponent(id)}`),
      updateRole: (id: string, role: string) =>
        rawRequest<RawUser>(`/api/admin/users/${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: { role },
        }),
      block: (id: string) =>
        rawRequest<RawUser>(`/api/admin/users/${encodeURIComponent(id)}/block`, {
          method: "POST",
        }),
      unblock: (id: string) =>
        rawRequest<RawUser>(`/api/admin/users/${encodeURIComponent(id)}/unblock`, {
          method: "POST",
        }),
    },
    transactions: {
      list: (params?: AdminTransactionListParams) =>
        rawRequest<{ transactions: RawTransaction[]; total: number }>(
          `/api/admin/transactions${buildQuery(
            params as Record<string, string | number | undefined>
          )}`
        ),
    },
  },
};

export default api;
