import { Handlers } from "$fresh/server.ts";
import { withAuth } from "../../utils/withAuth.ts";
import UsersSection from "../../islands/Admin/Users/index.tsx";

export const handler: Handlers = withAuth();

export default function AdminUsersPage() {
  return <UsersSection />;
}
