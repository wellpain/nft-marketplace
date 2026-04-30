const BASE = "/api";

function token() {
  return localStorage.getItem("token") || "";
}

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      Authorization: token() ? `Bearer ${token()}` : "",
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

export const api = {
  login: (walletAddress: string) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ wallet_address: walletAddress }),
    }),

  getMe: () => request("/auth/me"),

  createCollection: (formData: FormData) =>
    request("/collections", { method: "POST", body: formData }),

  getCollections: (page = 1, limit = 20) =>
    request(`/collections?page=${page}&limit=${limit}`),

  getMyCollections: () => request("/collections/mine"),

  getCollection: (id: number) => request(`/collections/${id}`),

  recordTransaction: (data: {
    type: string;
    collection_id: number;
    from_address: string;
    to_address: string;
    price: string;
    tx_hash: string;
  }) =>
    request("/marketplace/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getListings: () => request("/marketplace/listings"),

  getTransactions: (page = 1) => request(`/transactions?page=${page}`),

  // Admin
  getPending: () => request("/admin/pending"),
  review: (id: number, action: string) =>
    request(`/admin/review/${id}`, {
      method: "POST",
      body: JSON.stringify({ action }),
    }),
  getDashboard: () => request("/admin/dashboard"),
};
