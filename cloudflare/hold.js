// No asset directory or other bindings until access controls are in place.
export default {
  fetch() {
    return new Response(null, {
      status: 403,
      headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" }
    });
  }
};
