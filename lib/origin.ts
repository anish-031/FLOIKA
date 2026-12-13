export function requestHost(req: Request) {
  const forwarded = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "localhost";
  return forwarded.split(",")[0].trim();
}

export function requestOrigin(req: Request) {
  const host = requestHost(req);
  const protoHeader = req.headers.get("x-forwarded-proto");
  const proto = protoHeader?.split(",")[0].trim() || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

export function sameOrigin(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = req.headers.get("origin");
  if (!origin || origin === "null") return false;
  try {
    const protocol = new URL(origin).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}
