import { Handlers, PageProps, RouteConfig } from "$fresh/server.ts";
import { withAuth } from "../../../../utils/withAuth.ts";
import PageEditor from "../../../../islands/Admin/Pages/PageEditor/index.tsx";

export const config: RouteConfig = {
  skipInheritedLayouts: true // Skip inherited layouts
};

export const handler: Handlers = withAuth({});

export default function EditPagePage(props: PageProps) {
  const { id } = props.params;

  return (
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Editar Página - Data Visualization</title>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <PageEditor pageId={id} />
      </body>
    </html>
  );
}
