import { PageProps } from "$fresh/server.ts";
import LoginForm from "../islands/LoginForm.tsx";

export default function DataVisualizationLogin(_props: PageProps) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Login - Data Visualization</title>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <LoginForm />
      </body>
    </html>
  );
}
