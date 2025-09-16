import { useState, useEffect } from "preact/hooks";

interface Page {
  id: string;
  title: string;
  description: string;
  type: "visualization" | "external_link";
  content: string;
}

interface Chart {
  id: string;
  dataSourceId: string;
  script: string;
  chartType: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

interface TextBlock {
  id: string;
  content: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

interface PageContent {
  charts: Chart[];
  textBlocks: TextBlock[];
  alignedBoxes: unknown[];
}

interface PageViewerProps {
  pageId: string;
}

export default function PageViewer({ pageId }: PageViewerProps) {
  const [page, setPage] = useState<Page | null>(null);
  const [pageContent, setPageContent] = useState<PageContent>({
    charts: [],
    textBlocks: [],
    alignedBoxes: []
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPage();
  }, [pageId]);

  async function fetchPage() {
    setLoading(true);
    try {
      const res = await fetch(`/api/pages/${pageId}`);
      if (res.ok) {
        const data = await res.json();
        setPage(data);

        if (data.content && data.type === "visualization") {
          try {
            const content = JSON.parse(data.content);
            setPageContent(content);
          } catch {
            setPageContent({ charts: [], textBlocks: [], alignedBoxes: [] });
          }
        }
      }
    } catch (error) {
      console.error("Erro ao buscar página:", error);
    } finally {
      setLoading(false);
    }
  }

  function handleGoBack() {
    globalThis.history.back();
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
            onClick={handleGoBack}
            class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div class="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header class="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <button
              type="button"
              onClick={handleGoBack}
              class="text-slate-400 hover:text-white"
            >
              ← Voltar
            </button>
            <div>
              <h1 class="text-lg font-semibold">{page.title}</h1>
              <p class="text-sm text-slate-400">{page.description}</p>
            </div>
          </div>

          <div class="flex items-center space-x-2">
            <span
              class={`px-3 py-1 rounded-full text-xs font-medium ${
                page.type === "visualization"
                  ? "bg-blue-500/20 text-blue-400"
                  : "bg-green-500/20 text-green-400"
              }`}
            >
              {page.type === "visualization" ? "Visualização" : "Link Externo"}
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div class="h-[calc(100vh-80px)]">
        {page.type === "external_link" ? (
          <iframe
            src={page.content || "about:blank"}
            class="w-full h-full border-0"
            title={page.title}
          />
        ) : (
          <div class="relative h-full overflow-auto bg-slate-900 p-6">
            {/* Charts */}
            {pageContent.charts.map((chart) => (
              <div
                key={chart.id}
                class="absolute bg-slate-800 border border-slate-700 rounded-lg p-4 shadow-lg"
                style={{
                  left: `${chart.position.x}px`,
                  top: `${chart.position.y}px`,
                  width: `${chart.size.width}px`,
                  height: `${chart.size.height}px`
                }}
              >
                <div class="mb-2">
                  <h4 class="text-sm font-medium text-slate-300">
                    Gráfico{" "}
                    {chart.chartType.charAt(0).toUpperCase() +
                      chart.chartType.slice(1)}
                  </h4>
                </div>
                <div class="bg-slate-700 rounded h-[calc(100%-2rem)] flex items-center justify-center text-slate-400">
                  <div class="text-center">
                    <div class="w-12 h-12 mx-auto bg-slate-600 rounded-lg flex items-center justify-center mb-2">
                      <svg
                        class="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        ></path>
                      </svg>
                    </div>
                    <p class="text-xs">
                      Dados do gráfico serão carregados aqui
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* Text Blocks */}
            {pageContent.textBlocks.map((textBlock) => (
              <div
                key={textBlock.id}
                class="absolute bg-slate-800 border border-slate-700 rounded-lg p-4 shadow-lg"
                style={{
                  left: `${textBlock.position.x}px`,
                  top: `${textBlock.position.y}px`,
                  width: `${textBlock.size.width}px`,
                  height: `${textBlock.size.height}px`
                }}
              >
                <div class="text-sm text-white whitespace-pre-wrap h-full overflow-auto">
                  {textBlock.content}
                </div>
              </div>
            ))}

            {/* Empty State */}
            {pageContent.charts.length === 0 &&
              pageContent.textBlocks.length === 0 && (
                <div class="flex items-center justify-center h-full text-slate-400">
                  <div class="text-center">
                    <div class="w-16 h-16 mx-auto bg-slate-800 rounded-full flex items-center justify-center mb-4">
                      <svg
                        class="w-8 h-8"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        ></path>
                      </svg>
                    </div>
                    <h3 class="text-lg font-medium mb-2">
                      Página em construção
                    </h3>
                    <p class="text-sm">
                      Esta página ainda não possui conteúdo configurado.
                    </p>
                  </div>
                </div>
              )}
          </div>
        )}
      </div>
    </div>
  );
}
