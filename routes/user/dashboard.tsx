import { Handlers, PageProps } from "$fresh/server.ts";
import UserDashboard from "../../islands/UserDashboard.tsx";
import { withAuth } from "./../../utils/withAuth.ts";

export const handler: Handlers = withAuth();

export default function UserDashboardPage(_props: PageProps) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Dashboard - Data Visualization</title>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <UserDashboard />
      </body>
    </html>
  );
}
