import { useState, useEffect } from "preact/hooks";

interface Page {
  id: string;
  title: string;
  description: string;
  type: "visualization" | "external_link";
  content: string;
}

interface AppSettings {
  appTitle: string;
  language: string;
}

export default function UserDashboard() {
  const [pages, setPages] = useState<Page[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    appTitle: "Empresa",
    language: "pt-BR"
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      await Promise.all([fetchPages(), fetchAppSettings()]);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchPages() {
    const res = await fetch("/api/pages");
    if (res.ok) {
      const data = await res.json();
      setPages(data);
    }
  }

  async function fetchAppSettings() {
    const res = await fetch("/api/app-settings");
    if (res.ok) {
      const data = await res.json();
      setAppSettings(data);
    }
  }

  function handleLogout() {
    globalThis.location.href = "/logout";
  }

  function handlePageClick(page: Page) {
    if (page.type === "external_link") {
      // Abrir link externo em nova aba
      globalThis.open(page.content, "_blank");
    } else {
      // Navegar para página de visualização
      globalThis.location.href = `/page/${page.id}`;
    }
  }

  const filteredPages = pages.filter((page) =>
    page.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div class="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header class="bg-slate-800 border-b border-slate-700">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <div class="flex items-center">
              <div class="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mr-3">
                <svg
                  class="w-4 h-4 text-white"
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
              <div>
                <h1 class="text-lg font-semibold text-white">
                  {appSettings.appTitle}
                </h1>
                <p class="text-xs text-slate-400">data visualization</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              class="px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="mb-8">
          <h2 class="text-2xl font-bold text-white mb-2">Suas Páginas</h2>
          <p class="text-slate-400">
            Acesse as páginas de visualização disponíveis para você.
          </p>
        </div>

        {/* Search */}
        <div class="mb-8">
          <div class="relative max-w-md">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                class="h-5 w-5 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                ></path>
              </svg>
            </div>
            <input
              type="text"
              placeholder="Buscar páginas..."
              value={searchTerm}
              onInput={(e) =>
                setSearchTerm((e.target as HTMLInputElement).value)
              }
              class="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Pages Grid */}
        {loading ? (
          <div class="flex items-center justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
          </div>
        ) : filteredPages.length === 0 ? (
          <div class="text-center py-12">
            <div class="w-16 h-16 mx-auto bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <svg
                class="w-8 h-8 text-slate-400"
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
            <h3 class="text-lg font-medium text-white mb-2">
              Nenhuma página encontrada
            </h3>
            <p class="text-slate-400">
              {searchTerm
                ? "Tente ajustar sua busca."
                : "Você ainda não tem acesso a nenhuma página."}
            </p>
          </div>
        ) : (
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPages.map((page) => (
              <div
                key={page.id}
                onClick={() => handlePageClick(page)}
                class="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-purple-500 transition-all duration-200 cursor-pointer group hover:shadow-lg hover:shadow-purple-500/10"
              >
                <div class="flex items-start justify-between mb-4">
                  <div class="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                    {page.type === "visualization" ? (
                      <svg
                        class="w-6 h-6 text-white"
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
                    ) : (
                      <svg
                        class="w-6 h-6 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        ></path>
                      </svg>
                    )}
                  </div>

                  <span
                    class={`px-2 py-1 rounded-full text-xs font-medium ${
                      page.type === "visualization"
                        ? "bg-blue-500/20 text-blue-400"
                        : "bg-green-500/20 text-green-400"
                    }`}
                  >
                    {page.type === "visualization"
                      ? "Visualização"
                      : "Link Externo"}
                  </span>
                </div>

                <h3 class="text-lg font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">
                  {page.title}
                </h3>

                <p class="text-slate-400 text-sm line-clamp-3">
                  {page.description}
                </p>

                <div class="mt-4 flex items-center text-purple-400 text-sm font-medium">
                  <span>Acessar</span>
                  <svg
                    class="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-200"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 5l7 7-7 7"
                    ></path>
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
