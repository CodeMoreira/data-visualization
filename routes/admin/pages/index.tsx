import { Handlers, PageProps } from "$fresh/server.ts";
import { getTokenFromCookie, verifyJWT } from "../../../utils/auth.ts";
import { withAuth } from "../../../utils/withAuth.ts";
import AdminPagesClient from "../../../islands/Admin/Pages/AdminPages.tsx";

export const handler: Handlers = withAuth({
  async GET(req, ctx) {
    const token = getTokenFromCookie(req);
    if (!token || !(await verifyJWT(token))) {
      return Response.redirect("/login", 302);
    }
    return ctx.render();
  }
});

export default function AdminPages(_props: PageProps) {
  return <AdminPagesClient />;
}
