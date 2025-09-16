import { useEffect } from "preact/hooks";
import { useState } from "preact/hooks";
import { DataSource, Page } from "../../../../utils/db.ts";
import PageEditorInternal, { content } from "./Internal.tsx";
import PageEditorExternal from "./Extermal.tsx";

interface PageEditorProps {
  pageId: string;
}

export default function PageEditor({ pageId }: PageEditorProps) {
  const [page, setPage] = useState<Page | null>(null);
  const [content, setContent] = useState<content | null>(null);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showEditPageModal, setShowEditPageModal] = useState(false);
  const [editPageForm, setEditPageForm] = useState({
    title: "",
    description: ""
  });

  useEffect(() => {
    fetchData();
  }, [pageId]);

  async function fetchData() {
    setLoading(true);
    try {
      await Promise.all([fetchPage(), fetchDataSources()]);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      alert("Erro ao buscar dados");
    } finally {
      setLoading(false);
    }
  }

  async function fetchPage() {
    const res = await fetch(`/api/pages/${pageId}`);
    if (res.ok) {
      const data = await res.json();
      setPage(data);
      setContent(JSON.parse(data.content));
    }
  }

  async function fetchDataSources() {
    const res = await fetch("/api/datasources");
    if (res.ok) {
      const data = await res.json();
      if (!data) return;
      setDataSources(data);
    }
  }

  async function handleSavePage() {
    if (!page) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/pages/${page.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editPageForm.title,
          description: editPageForm.description
        })
      });

      if (res.ok) {
        globalThis.location.reload();
      }
    } catch (error) {
      console.error("Erro ao salvar página:", error);
      alert("Erro ao salvar página");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div class="min-h-screen bg-slate-900 flex items-center justify-center">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!page) {
    return (
      <div class="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div class="text-center">
          <h2 class="text-xl font-semibold mb-2">Página não encontrada</h2>
          <button
            type="button"
            onClick={() => (globalThis.location.href = "/admin/pages")}
            class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div class="h-screen w-screen grid grid-cols-1 grid-rows-[auto_1fr] bg-slate-900 text-white overflow-hidden">
      {/* Header */}
      <header class="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => (globalThis.location.href = "/admin/pages")}
              class="text-slate-400 hover:text-white"
            >
              ← Voltar
            </button>
            <div>
              <h1 class="text-lg font-semibold">{page.title}</h1>
              <p class="text-sm text-slate-400">Editor de Página</p>
            </div>
          </div>

          <div class="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setShowEditPageModal(true)}
              class="px-3 py-2 text-sm bg-slate-700 hover:bg-slate-600 rounded-lg"
            >
              Editar Info
            </button>
            <button
              type="button"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              class={`px-3 py-2 text-sm rounded-lg ${
                isPreviewMode
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              {isPreviewMode ? "Editar" : "Visualizar"}
            </button>
            <button
              type="button"
              onClick={handleSavePage}
              disabled={saving}
              class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </div>
      </header>

      {page.type === "external_link" ? (
        <PageEditorExternal page={page} isPreviewMode={isPreviewMode} />
      ) : (
        <PageEditorInternal
          content={content}
          setContent={setContent}
          dataSources={dataSources}
          isPreviewMode={isPreviewMode}
        />
      )}

      {/* Modais */}
      {showEditPageModal && (
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-slate-800 rounded-lg p-6 w-full max-w-md">
            <h3 class="text-lg font-semibold mb-4">Editar Página</h3>
            <div class="space-y-4">
              <input
                type="text"
                placeholder="Título"
                value={editPageForm.title}
                onInput={(e) =>
                  setEditPageForm({
                    ...editPageForm,
                    title: (e.target as HTMLInputElement).value
                  })
                }
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              />
              <textarea
                placeholder="Descrição"
                value={editPageForm.description}
                onInput={(e) =>
                  setEditPageForm({
                    ...editPageForm,
                    description: (e.target as HTMLTextAreaElement).value
                  })
                }
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white h-24"
              />
            </div>
            <div class="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                onClick={() => setShowEditPageModal(false)}
                class="px-4 py-2 text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => false}
                class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
