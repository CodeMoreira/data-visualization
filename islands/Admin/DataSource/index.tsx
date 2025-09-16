import { DataSource } from "../../../utils/db.ts";
import { useState, useEffect } from "preact/hooks";
import UpsertDataSource from "./upsertDataSource.tsx";

export default function DataSourcesSection() {
  const [isLoading, setIsLoading] = useState(false);
  const [openUpsertModal, setOpenUpsertModal] = useState(false);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [editDataSource, setEditDataSource] = useState<DataSource | null>(null);

  async function fetchDataSources() {
    const res = await fetch("/api/datasources");
    if (res.ok) {
      const data = await res.json();
      setDataSources(data);
    }
  }

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      await fetchDataSources();
      setIsLoading(false);
    })();
  }, []);

  function onCreateDataSource() {
    setOpenUpsertModal(true);
    setEditDataSource(null);
  }

  async function onDeleteDataSource(id: string) {
    if (confirm("Tem certeza que deseja excluir esta fonte de dados?")) {
      const res = await fetch(`/api/datasources/${id}`, { method: "DELETE" });
      if (res.ok) {
        globalThis.location.reload();
      } else {
        alert("Erro ao excluir fonte de dados");
      }
    }
  }

  function onEditDataSource(dataSource: DataSource) {
    setOpenUpsertModal(true);
    setEditDataSource(dataSource);
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <div>
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold">Fontes de Dados</h2>
          <button
            type="button"
            onClick={onCreateDataSource}
            class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            + Nova Fonte
          </button>
        </div>
        <div class="bg-slate-800 rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-slate-700">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Título
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  URL
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-700">
              {dataSources.map((ds) => (
                <tr key={ds.id}>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {ds.title}
                  </td>
                  <td class="px-6 py-4 text-sm text-slate-300 truncate max-w-xs">
                    {ds.fetchUrl}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      type="button"
                      onClick={() => onEditDataSource(ds)}
                      class="text-blue-400 hover:text-blue-300 mr-3"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDataSource(ds.id)}
                      class="text-red-400 hover:text-red-300"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <UpsertDataSource
        editDataSource={editDataSource}
        open={openUpsertModal}
        setOpen={setOpenUpsertModal}
      />
    </>
  );
}
