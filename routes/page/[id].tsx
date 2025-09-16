import { Handlers, PageProps } from "$fresh/server.ts";
import { withAuth } from "../../utils/withAuth.ts";
import PageViewer from "../../islands/Page/PageViewer.tsx";

export const handler: Handlers = withAuth({});

export default function ViewPagePage(props: PageProps) {
  const { id } = props.params;

  return (
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Visualizar Página - Data Visualization</title>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <PageViewer pageId={id} />
      </body>
    </html>
  );
}
