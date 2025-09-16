import { Handlers } from "$fresh/server.ts";

export const handler: Handlers = {
  async GET(req) {
    const url = new URL(req.url);
    const headers = new Headers(req.headers);

    // reset all data
    const res = await fetch(url.origin + "/api/reset");
    if (res.ok) {
      // Redirect to the home page (or login page)
      headers.set("location", "/");
      return new Response(null, { status: 302, headers });
    }
    return new Response(null, { status: 500 });
  }
};
