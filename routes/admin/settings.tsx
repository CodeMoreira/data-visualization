import { Handlers } from "$fresh/server.ts";
import { withAuth } from "../../utils/withAuth.ts";
import SettingsSection from "../../islands/Admin/Settings/SettingsSection.tsx";

export const handler: Handlers = withAuth();

export default function AdminSettingsPage() {
  return <SettingsSection />;
}
