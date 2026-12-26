import { createRemoteJWKSet, jwtVerify } from "jose";

// The named email list lives in Cloudflare Access. Require this application's
// signed assertion as well, so removing Access cannot make the files public.
const issuer = "https://htcadalf.cloudflareaccess.com";
const audience = "47e1ffdcb269d47f73c6f17f567fb1f8da877c8901da0e694a8ec3d326eb0241";
const keys = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer));
const privacy = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow"
};
const deny = () => new Response(null, {status: 403, headers: privacy});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.origin !== "https://book.htcadalf.workers.dev" ||
        !["GET", "HEAD"].includes(request.method)) return deny();
    const token = request.headers.get("Cf-Access-Jwt-Assertion");
    if (!token) return deny();
    try {
      const { payload } = await jwtVerify(token, keys, {
        issuer, audience, algorithms: ["RS256"], requiredClaims: ["exp", "email"]
      });
      if (typeof payload.email !== "string" || !payload.email) return deny();
    } catch {
      return deny();
    }
    if (url.pathname === "/") url.pathname = "/index.html";
    const headers = new Headers();
    for (const name of ["Range", "If-Range", "If-None-Match", "If-Modified-Since"]) {
      if (request.headers.has(name)) headers.set(name, request.headers.get(name));
    }
    const asset = await env.ASSETS.fetch(new Request(url, {method: request.method, headers}));
    const response = new Response(asset.body, asset);
    for (const [name, value] of Object.entries(privacy)) response.headers.set(name, value);
    return response;
  }
};
