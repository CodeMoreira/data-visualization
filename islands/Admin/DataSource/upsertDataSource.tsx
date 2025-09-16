import { useState } from "preact/hooks";
import { DataSource } from "../../../utils/db.ts";

interface UpsertDataSourceProps {
  editDataSource: DataSource | null;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const defaultDataSource: Omit<DataSource, "id"> = {
  title: "",
  fetchUrl: ""
};

export default function UpsertDataSource({
  editDataSource,
  open,
  setOpen
}: UpsertDataSourceProps) {
  const [newDataSource, setNewDataSource] =
    useState<Omit<DataSource, "id">>(defaultDataSource);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateDataSource() {
    if (!newDataSource.title || !newDataSource.fetchUrl) return;

    try {
      const res = await fetch("/api/datasources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDataSource)
      });
      const data = await res.json();

      if (res.ok) {
        globalThis.location.reload();
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error("Erro ao criar fonte de dados:", error);
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Erro ao criar fonte de dados");
      }
    }
  }

  async function handleUpdateDataSource() {
    if (!newDataSource.title || !newDataSource.fetchUrl) return;

    try {
      const res = await fetch(`/api/datasources/${editDataSource?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDataSource)
      });
      const data = await res.json();

      if (res.ok) {
        globalThis.location.reload();
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error("Erro ao atualizar fonte de dados:", error);
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Erro ao atualizar fonte de dados");
      }
    }
  }

  function handleSubmit() {
    if (editDataSource) {
      handleUpdateDataSource();
    } else {
      handleCreateDataSource();
    }
  }

  if (!open) return null;

  return (
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-slate-800 rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-semibold mb-4">Nova Fonte de Dados</h3>
        <div class="space-y-4">
          <div>
            <h4 class="text-sm font-semibold mb-2">Título</h4>
            <input
              type="text"
              placeholder="Título"
              value={newDataSource.title}
              onInput={(e) =>
                setNewDataSource({
                  ...newDataSource,
                  title: (e.target as HTMLInputElement).value
                })
              }
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>

          <div>
            <h4 class="text-sm font-semibold mb-2">URL da API</h4>
            <input
              type="url"
              placeholder="URL da API"
              value={newDataSource.fetchUrl}
              onInput={(e) =>
                setNewDataSource({
                  ...newDataSource,
                  fetchUrl: (e.target as HTMLInputElement).value
                })
              }
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>

          {error && <p class="text-red-500">{error}</p>}
        </div>
        <div class="flex justify-end space-x-3 mt-6">
          <button
            type="button"
            onClick={() => setOpen(false)}
            class="px-4 py-2 text-slate-300 hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
