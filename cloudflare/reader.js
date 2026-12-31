import { previous } from "./previous.js";
import { createRemoteJWKSet, jwtVerify } from "jose";

const apex = "https://htcadalf.com";
const preview = "https://book.htcadalf.workers.dev";
const issuer = "https://htcadalf.cloudflareaccess.com";
const audience = "47e1ffdcb269d47f73c6f17f567fb1f8da877c8901da0e694a8ec3d326eb0241";
const keys = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer));

const baseHeaders = {
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff"
};
const privateHeaders = {
  ...baseHeaders,
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow"
};
const deny = () => new Response(null, {status: 403, headers: privateHeaders});

async function authorizedPreview(request) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer, audience, algorithms: ["RS256"], requiredClaims: ["exp", "email"]
    });
    return typeof payload.email === "string" && !!payload.email;
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!["GET", "HEAD"].includes(request.method)) return deny();
    if (["https://www.htcadalf.com", "http://www.htcadalf.com", "http://htcadalf.com"].includes(url.origin)) {
      // Keep the absolute origin fixed even when the path starts with //.
      // Omitting a fragment lets browsers carry the original anchor forward.
      return new Response(null, {status: 308, headers: {
        ...baseHeaders, "Location": apex + url.pathname + url.search,
        "Cache-Control": "public, max-age=300"
      }});
    }
    const isPreview = url.origin === preview;
    if (isPreview) {
      if (!(await authorizedPreview(request))) return deny();
    } else if (url.origin !== apex) {
      return deny();
    }

    // Only exact, previously issued version keys select archived PDFs.
    const key = url.searchParams.get("v");
    const archived = previous.get(url.pathname + (key ? "?v=" + key : "")) ?? previous.get(url.pathname);
    if (archived) {
      return new Response(null, {status: 302, headers: {
        ...(isPreview ? privateHeaders : baseHeaders),
        "Location": url.origin + archived, "Cache-Control": "no-store"
      }});
    }
    // Cloudflare's html_handling is "none": preserve signed /index.html
    // paths, especially the solution-grading links embedded in chapter PDFs.
    if (url.pathname === "/") url.pathname = "/index.html";
    const headers = new Headers();
    for (const name of ["Range", "If-Range", "If-None-Match", "If-Modified-Since"]) {
      if (request.headers.has(name)) headers.set(name, request.headers.get(name));
    }
    const asset = await env.ASSETS.fetch(new Request(url, {method: request.method, headers}));
    const response = new Response(asset.body, asset);
    const policy = isPreview ? privateHeaders : baseHeaders;
    for (const [name, value] of Object.entries(policy)) response.headers.set(name, value);
    if (!isPreview) {
      // Paths may be reused across editions. Keep ETags and revalidate.
      response.headers.delete("X-Robots-Tag");
      response.headers.set("Cache-Control", response.status >= 400
        ? "no-store" : "public, no-cache, must-revalidate");
    }
    return response;
  }
};
