/**
 * API client for backend server communication
 * All API calls go to the Express backend at NEXT_PUBLIC_API_URL
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface FetchOptions extends RequestInit {
  token?: string;
}

/**
 * Base fetch wrapper that handles auth tokens and error responses
 */
async function apiFetch<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { token, ...fetchOptions } = options;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  // Add Bearer token if provided
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
    credentials: 'include', // Include cookies for auth
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.error?.message || data.message || 'Request failed';
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

// API client methods
export const api = {
  // Services
  services: {
    list: (params?: {
      search?: string;
      category?: string;
      location?: string;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
      limit?: number;
      offset?: number;
    }) => {
      const query = new URLSearchParams();
      if (params?.search) query.set('search', params.search);
      if (params?.category) query.set('category', params.category);
      if (params?.location) query.set('location', params.location);
      if (params?.sortBy) query.set('sortBy', params.sortBy);
      if (params?.sortOrder) query.set('sortOrder', params.sortOrder);
      if (params?.limit) query.set('limit', String(params.limit));
      if (params?.offset) query.set('offset', String(params.offset));

      return apiFetch<{ services: unknown[]; total: number }>(
        `/api/services?${query.toString()}`
      );
    },

    get: (id: string) =>
      apiFetch<{ service: unknown }>(`/api/services/${id}`),
  },

  // Bookings (Customer)
  bookings: {
    create: (data: {
      serviceId: string;
      eventDate: string;
      eventLocation?: string;
      message?: string;
    }, token: string) =>
      apiFetch(`/api/bookings`, {
        method: 'POST',
        body: JSON.stringify(data),
        token,
      }),

    list: (token: string) =>
      apiFetch<{ bookings: unknown[] }>(`/api/bookings`, { token }),

    get: (id: string, token: string) =>
      apiFetch(`/api/bookings/${id}`, { token }),

    cancel: (id: string, token: string) =>
      apiFetch(`/api/bookings/${id}/cancel`, {
        method: 'PATCH',
        token,
      }),
  },

  // Vendor Services
  vendor: {
    services: {
      list: (token: string) =>
        apiFetch<{ services: unknown[] }>(`/api/vendor/services`, { token }),

      create: (data: FormData, token: string) =>
        apiFetch(`/api/vendor/services`, {
          method: 'POST',
          body: data,
          headers: {}, // Let browser set Content-Type for FormData
          token,
        }),

      update: (id: string, data: unknown, token: string) =>
        apiFetch(`/api/vendor/services/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
          token,
        }),

      delete: (id: string, token: string) =>
        apiFetch(`/api/vendor/services/${id}`, {
          method: 'DELETE',
          token,
        }),

      publish: (id: string, token: string) =>
        apiFetch(`/api/vendor/services/${id}/publish`, {
          method: 'PATCH',
          token,
        }),

      unpublish: (id: string, token: string) =>
        apiFetch(`/api/vendor/services/${id}/unpublish`, {
          method: 'PATCH',
          token,
        }),
    },

    bookings: {
      list: (token: string) =>
        apiFetch<{ bookings: unknown[] }>(`/api/bookings/vendor`, { token }),

      accept: (id: string, token: string) =>
        apiFetch(`/api/bookings/vendor/${id}/accept`, {
          method: 'PATCH',
          token,
        }),

      reject: (id: string, token: string) =>
        apiFetch(`/api/bookings/vendor/${id}/reject`, {
          method: 'PATCH',
          token,
        }),
    },

    profile: {
      get: (token: string) =>
        apiFetch(`/api/profile`, { token }),

      update: (data: unknown, token: string) =>
        apiFetch(`/api/profile`, {
          method: 'PUT',
          body: JSON.stringify(data),
          token,
        }),
    },
  },

  // Admin
  admin: {
    services: {
      list: (token: string) =>
        apiFetch<{ services: unknown[] }>(`/api/admin/services`, { token }),

      approve: (id: string, token: string) =>
        apiFetch(`/api/admin/services/${id}/approve`, {
          method: 'PATCH',
          token,
        }),

      reject: (id: string, token: string) =>
        apiFetch(`/api/admin/services/${id}/reject`, {
          method: 'PATCH',
          token,
        }),
    },

    users: {
      list: (token: string) =>
        apiFetch<{ users: unknown[] }>(`/api/admin/users`, { token }),

      update: (id: string, data: unknown, token: string) =>
        apiFetch(`/api/admin/users/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
          token,
        }),

      block: (id: string, token: string) =>
        apiFetch(`/api/admin/users/${id}/block`, {
          method: 'PATCH',
          token,
        }),

      unblock: (id: string, token: string) =>
        apiFetch(`/api/admin/users/${id}/unblock`, {
          method: 'PATCH',
          token,
        }),
    },
  },

  // Profile
  profile: {
    get: (token: string) =>
      apiFetch(`/api/profile`, { token }),

    update: (data: unknown, token: string) =>
      apiFetch(`/api/profile`, {
        method: 'PUT',
        body: JSON.stringify(data),
        token,
      }),
  },

  // Health check
  health: () => apiFetch<{ status: string }>('/health'),
};
