import { Handlers, PageProps } from "$fresh/server.ts";
import { withAuth } from "../../utils/withAuth.ts";
import DataSourcesSection from "../../islands/Admin/DataSource/index.tsx";

export const handler: Handlers = withAuth({
  async GET(req, ctx) {
    const url = new URL(req.url);
    const res = await fetch(url.origin + "/api/datasources");
    if (res.ok) {
      const data = await res.json();
      return ctx.render({ dataSources: data });
    }
    return ctx.render({ dataSources: [] });
  }
});

export default function AdminDataSourcesPage(props: PageProps) {
  const { dataSources } = props.data;
  return (
    <DataSourcesSection
      dataSources={dataSources}
      onCreateDataSource={() => {}}
      onDeleteDataSource={() => {}}
    />
  );
}
