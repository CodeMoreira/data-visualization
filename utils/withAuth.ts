import { getTokenFromCookie, verifyJWT } from "./auth.ts";
import { Handlers } from "$fresh/server.ts";

export function withAuth(handler: Handlers = {}): Handlers {
  return {
    async GET(req, ctx) {
      const token = getTokenFromCookie(req);
      if (!token || !(await verifyJWT(token))) {
        const url = new URL(req.url);
        url.pathname = "/";
        url.search = "";
        return Response.redirect(url.toString(), 302);
      }
      return handler.GET ? handler.GET(req, ctx) : ctx.render();
    },
    ...handler
  };
}
