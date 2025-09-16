import { Handlers } from "$fresh/server.ts";
import { deleteCookie } from "https://deno.land/std@0.224.0/http/cookie.ts";

export const handler: Handlers = {
  GET(req) {
    const url = new URL(req.url);
    const headers = new Headers(req.headers);

    // Delete the 'auth' cookie
    deleteCookie(headers, "auth", { path: "/", domain: url.hostname });

    // Redirect to the home page (or login page)
    headers.set("location", "/");
    return new Response(null, { status: 302, headers });
  }
};
