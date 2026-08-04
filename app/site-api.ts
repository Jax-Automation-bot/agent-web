type ApiPayload = Record<string, unknown>;

type ApiResult = {
  ok: boolean;
  data?: ApiPayload;
};

async function request(
  path: string,
  method: "GET" | "POST" = "GET",
  payload?: ApiPayload,
): Promise<ApiResult> {
  try {
    const response = await fetch(path, {
      method,
      cache: "no-store",
      headers: payload ? { "content-type": "application/json" } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const data = (await response.json()) as ApiPayload;
    return { ok: response.ok, data };
  } catch {
    return { ok: false };
  }
}

/**
 * Frontend API integration points.
 * Replace the matching route handlers with production services when available.
 */
export const siteApi = {
  bootstrap: () => request("/api/site/bootstrap"),
  refresh: () => request("/api/site/refresh", "POST", { source: "browser_reload" }),
  action: (action: string, payload: ApiPayload = {}) =>
    request("/api/site/action", "POST", { action, ...payload }),
  createOrder: (payload: ApiPayload) =>
    request("/api/orders", "POST", payload),
};
