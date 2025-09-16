import { useState } from "preact/hooks";
import { useEffect } from "preact/hooks";
import { Page } from "../../../../utils/db.ts";

interface PageEditorExternalProps {
  page: Page;
  isPreviewMode: boolean;
}

export default function PageEditorExternal({
  page,
  isPreviewMode
}: PageEditorExternalProps) {
  const [link, setLink] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setLink(page.content);
  }, [page]);

  async function handleSaveLink() {
    try {
      setIsSaving(true);
      const res = await fetch(`/api/pages/${page.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: link })
      });
      const data = await res.json();
      if (res.ok) {
        globalThis.location.reload();
      } else {
        console.error("Erro ao salvar link externo:", data);
        alert("Erro ao salvar link externo");
      }
    } catch (error) {
      console.error("Erro ao salvar link externo:", error);
      alert("Erro ao salvar link externo");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div class="min-h-full bg-slate-900 text-white">
      <div class="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        {!isPreviewMode && (
          <div class="w-64 bg-slate-800 border-r border-slate-700 p-4">
            <div class="mt-6">
              <h4 class="text-sm font-medium text-slate-300 mb-2">
                Link Externo
              </h4>
              <input
                type="url"
                value={link}
                onInput={(e) => setLink((e.target as HTMLInputElement).value)}
                placeholder="URL do site"
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm"
              />

              <button
                type="button"
                onClick={handleSaveLink}
                disabled={isSaving || link === page.content}
                class={`mt-4 px-4 py-2 rounded-lg transition-colors ${
                  isSaving || link === page.content
                    ? "bg-slate-600 cursor-not-allowed opacity-50"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {isSaving ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </div>
        )}

        <div class="flex-1 relative overflow-auto bg-slate-900">
          <iframe
            src={link}
            class="w-full h-full border-0"
            title="External Content"
            frameborder="0"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
