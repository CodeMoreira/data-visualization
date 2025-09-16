import { ComponentChildren } from "preact/src/index.d.ts";
import AdminSidebar from "./AdminSidebar.tsx";

export default function AdminLayout({
  children
}: {
  children: ComponentChildren;
}) {
  return (
    <div class="w-screen h-screen flex overflow-hidden">
      <AdminSidebar />
      <div class="h-full w-full bg-slate-900 text-white p-4">{children}</div>
    </div>
  );
}
