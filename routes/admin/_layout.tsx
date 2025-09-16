import { Handlers, PageProps } from "$fresh/server.ts";
import AdminLayout from "../../islands/Admin/AdminLayout.tsx";
import { loadSettings } from "../../utils/appSettings.ts";

export const handler: Handlers = {
  async GET(_req, ctx) {
    await loadSettings();

    return ctx.render();
  }
};

export default function Layout({ Component }: PageProps) {
  return (
    <AdminLayout>
      <Component />
    </AdminLayout>
  );
}
