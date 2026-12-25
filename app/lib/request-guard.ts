// Best-effort per-instance throttling. No database work on the browsing path.
const windows = new Map<string, { expires: number; count: number }>();
const limits = { contact: 5, request: 5, checkout: 10, quote: 90 };

export function guardForm(request: Request, route: keyof typeof limits) {
  const headers = request.headers;
  if (headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Invalid origin." }, { status: 403 });
  }
  if (headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "Expected JSON." }, { status: 415 });
  }
  if (Number(headers.get("content-length")) > 128 * 1024) {
    return Response.json({ error: "Request too large." }, { status: 413 });
  }
  const ip = headers.get("x-real-ip");
  if (!ip) return;
  const key = route + ":" + ip;
  const now = Date.now();
  const entry = windows.get(key);
  if (!entry || now >= entry.expires) {
    if (windows.size >= 5000) windows.delete(windows.keys().next().value!);
    windows.set(key, { expires: now + 60000, count: 1 });
  } else if (++entry.count > limits[route]) {
    return Response.json({ error: "Please wait a minute before trying again." }, {
      status: 429, headers: { "Retry-After": String(Math.ceil((entry.expires - now) / 1000)) },
    });
  }
}
