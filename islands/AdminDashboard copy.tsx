import { useState, useEffect } from "preact/hooks";

interface User {
  id: string;
  username: string;
  role: "admin" | "normal";
  accessiblePages: string[];
}

interface Page {
  id: string;
  title: string;
  description: string;
  type: "visualization" | "external_link";
  content: string;
}

interface DataSource {
  id: string;
  title: string;
  fetchUrl: string;
}

interface AppSettings {
  appTitle: string;
  language: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("pages");
  const [pages, setPages] = useState<Page[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    appTitle: "Empresa",
    language: "pt-BR"
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Modais
  const [showCreatePageModal, setShowCreatePageModal] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showCreateDataSourceModal, setShowCreateDataSourceModal] =
    useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Estados dos formulários
  const [newPage, setNewPage] = useState({
    title: "",
    description: "",
    type: "visualization" as "visualization" | "external_link"
  });
  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    role: "normal" as "admin" | "normal",
    accessiblePages: [] as string[]
  });
  const [newDataSource, setNewDataSource] = useState({
    title: "",
    fetchUrl: ""
  });
  const [settingsForm, setSettingsForm] = useState({
    appTitle: "",
    language: "pt-BR"
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      await Promise.all([
        fetchPages(),
        fetchUsers(),
        fetchDataSources(),
        fetchAppSettings()
      ]);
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

  async function fetchUsers() {
    const res = await fetch("/api/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data);
    }
  }

  async function fetchDataSources() {
    const res = await fetch("/api/datasources");
    if (res.ok) {
      const data = await res.json();
      setDataSources(data);
    }
  }

  async function fetchAppSettings() {
    const res = await fetch("/api/app-settings");
    if (res.ok) {
      const data = await res.json();
      setAppSettings(data);
      setSettingsForm(data);
    }
  }

  async function handleCreatePage() {
    if (!newPage.title || !newPage.description) return;

    const res = await fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPage)
    });

    if (res.ok) {
      setShowCreatePageModal(false);
      setNewPage({ title: "", description: "", type: "visualization" });
      fetchPages();
    }
  }

  async function handleCreateUser() {
    if (!newUser.username || !newUser.password) return;

    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser)
    });

    if (res.ok) {
      setShowCreateUserModal(false);
      setNewUser({
        username: "",
        password: "",
        role: "normal",
        accessiblePages: []
      });
      fetchUsers();
    }
  }

  async function handleCreateDataSource() {
    if (!newDataSource.title || !newDataSource.fetchUrl) return;

    const res = await fetch("/api/datasources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newDataSource)
    });

    if (res.ok) {
      setShowCreateDataSourceModal(false);
      setNewDataSource({ title: "", fetchUrl: "" });
      fetchDataSources();
    }
  }

  async function handleUpdateSettings() {
    const res = await fetch("/api/app-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsForm)
    });

    if (res.ok) {
      setShowSettingsModal(false);
      fetchAppSettings();
    }
  }

  async function handleDeletePage(id: string) {
    if (confirm("Tem certeza que deseja excluir esta página?")) {
      const res = await fetch(`/api/pages/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchPages();
      }
    }
  }

  async function handleDeleteUser(id: string) {
    if (confirm("Tem certeza que deseja excluir este usuário?")) {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchUsers();
      }
    }
  }

  async function handleDeleteDataSource(id: string) {
    if (confirm("Tem certeza que deseja excluir esta fonte de dados?")) {
      const res = await fetch(`/api/datasources/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchDataSources();
      }
    }
  }

  async function handleDuplicatePage(id: string) {
    const res = await fetch(`/api/pages/${id}/duplicate`, { method: "POST" });
    if (res.ok) {
      fetchPages();
    }
  }

  function handleLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    globalThis.location.href = "/data-viz-login";
  }

  const filteredPages = pages.filter((page) =>
    page.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  console.log(filteredPages);

  return (
    <div class="min-h-screen bg-slate-900 text-white">
      {/* Sidebar */}
      <div class="fixed inset-y-0 left-0 w-64 bg-slate-800 border-r border-slate-700">
        <div class="p-6">
          <h1 class="text-xl font-bold text-white">{appSettings.appTitle}</h1>
          <p class="text-sm text-slate-400">Admin Dashboard</p>
        </div>

        <nav class="mt-6">
          <button
            type="button"
            onClick={() => setActiveTab("pages")}
            class={`w-full text-left px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "pages"
                ? "bg-purple-600 text-white"
                : "text-slate-300 hover:bg-slate-700"
            }`}
          >
            📊 Páginas
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            class={`w-full text-left px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "users"
                ? "bg-purple-600 text-white"
                : "text-slate-300 hover:bg-slate-700"
            }`}
          >
            👥 Usuários
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("datasources")}
            class={`w-full text-left px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "datasources"
                ? "bg-purple-600 text-white"
                : "text-slate-300 hover:bg-slate-700"
            }`}
          >
            🔗 Fontes de Dados
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            class={`w-full text-left px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "settings"
                ? "bg-purple-600 text-white"
                : "text-slate-300 hover:bg-slate-700"
            }`}
          >
            ⚙️ Configurações
          </button>
        </nav>

        <div class="absolute bottom-6 left-6 right-6">
          <button
            type="button"
            onClick={handleLogout}
            class="w-full px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
          >
            🚪 Sair
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div class="ml-64 p-8">
        {activeTab === "pages" && (
          <div>
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-2xl font-bold">Páginas</h2>
              <button
                type="button"
                onClick={() => setShowCreatePageModal(true)}
                class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
              >
                + Nova Página
              </button>
            </div>

            <div class="mb-6">
              <input
                type="text"
                placeholder="Buscar páginas..."
                value={searchTerm}
                onInput={(e) =>
                  setSearchTerm((e.target as HTMLInputElement).value)
                }
                class="w-full max-w-md px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPages.map((page) => (
                <div
                  key={page.id}
                  class="bg-slate-800 rounded-lg p-6 border border-slate-700"
                >
                  <div class="flex justify-between items-start mb-4">
                    <h3 class="text-lg font-semibold">{page.title}</h3>
                    <div class="relative">
                      <button
                        type="button"
                        class="text-slate-400 hover:text-white"
                      >
                        ⋮
                      </button>
                      <div class="absolute right-0 mt-2 w-48 bg-slate-700 rounded-lg shadow-lg z-10 hidden">
                        <button
                          type="button"
                          class="w-full text-left px-4 py-2 hover:bg-slate-600"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicatePage(page.id)}
                          class="w-full text-left px-4 py-2 hover:bg-slate-600"
                        >
                          Duplicar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePage(page.id)}
                          class="w-full text-left px-4 py-2 hover:bg-slate-600 text-red-400"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                  <p class="text-slate-400 text-sm mb-4">{page.description}</p>
                  <div class="flex items-center justify-between">
                    <span
                      class={`px-2 py-1 rounded text-xs ${
                        page.type === "visualization"
                          ? "bg-blue-600"
                          : "bg-green-600"
                      }`}
                    >
                      {page.type === "visualization"
                        ? "Visualização"
                        : "Link Externo"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div>
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-2xl font-bold">Usuários</h2>
              <button
                type="button"
                onClick={() => setShowCreateUserModal(true)}
                class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
              >
                + Novo Usuário
              </button>
            </div>

            <div class="bg-slate-800 rounded-lg overflow-hidden">
              <table class="w-full">
                <thead class="bg-slate-700">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                      Usuário
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                      Role
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                      Páginas Acessíveis
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-700">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-white">
                        {user.username}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap">
                        <span
                          class={`px-2 py-1 rounded text-xs ${
                            user.role === "admin" ? "bg-red-600" : "bg-blue-600"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-sm text-slate-300">
                        {user.accessiblePages?.length} páginas
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          type="button"
                          class="text-blue-400 hover:text-blue-300 mr-3"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(user.id)}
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
        )}

        {activeTab === "datasources" && (
          <div>
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-2xl font-bold">Fontes de Dados</h2>
              <button
                type="button"
                onClick={() => setShowCreateDataSourceModal(true)}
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
                          class="text-blue-400 hover:text-blue-300 mr-3"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDataSource(ds.id)}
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
        )}

        {activeTab === "settings" && (
          <div>
            <h2 class="text-2xl font-bold mb-6">Configurações</h2>
            <div class="bg-slate-800 rounded-lg p-6 max-w-md">
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-300 mb-2">
                    Título da Aplicação
                  </label>
                  <input
                    type="text"
                    value={settingsForm.appTitle}
                    onInput={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        appTitle: (e.target as HTMLInputElement).value
                      })
                    }
                    class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-300 mb-2">
                    Idioma
                  </label>
                  <select
                    value={settingsForm.language}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        language: (e.target as HTMLSelectElement).value
                      })
                    }
                    class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                  >
                    <option value="pt-BR">Português (Brasil)</option>
                    <option value="en-US">English (US)</option>
                  </select>
                </div>
                <button
                  onClick={handleUpdateSettings}
                  class="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                >
                  Salvar Configurações
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modais */}
      {showCreatePageModal && (
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-slate-800 rounded-lg p-6 w-full max-w-md">
            <h3 class="text-lg font-semibold mb-4">Nova Página</h3>
            <div class="space-y-4">
              <input
                type="text"
                placeholder="Título"
                value={newPage.title}
                onInput={(e) =>
                  setNewPage({
                    ...newPage,
                    title: (e.target as HTMLInputElement).value
                  })
                }
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              />
              <textarea
                placeholder="Descrição"
                value={newPage.description}
                onInput={(e) =>
                  setNewPage({
                    ...newPage,
                    description: (e.target as HTMLTextAreaElement).value
                  })
                }
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white h-24"
              />
              <select
                value={newPage.type}
                onChange={(e) =>
                  setNewPage({
                    ...newPage,
                    type: (e.target as HTMLSelectElement).value as
                      | "visualization"
                      | "external_link"
                  })
                }
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              >
                <option value="visualization">Visualização</option>
                <option value="external_link">Link Externo</option>
              </select>
            </div>
            <div class="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCreatePageModal(false)}
                class="px-4 py-2 text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreatePage}
                class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateUserModal && (
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-slate-800 rounded-lg p-6 w-full max-w-md">
            <h3 class="text-lg font-semibold mb-4">Novo Usuário</h3>
            <div class="space-y-4">
              <input
                type="text"
                placeholder="Nome de usuário"
                value={newUser.username}
                onInput={(e) =>
                  setNewUser({
                    ...newUser,
                    username: (e.target as HTMLInputElement).value
                  })
                }
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              />
              <input
                type="password"
                placeholder="Senha"
                value={newUser.password}
                onInput={(e) =>
                  setNewUser({
                    ...newUser,
                    password: (e.target as HTMLInputElement).value
                  })
                }
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              />
              <select
                value={newUser.role}
                onChange={(e) =>
                  setNewUser({
                    ...newUser,
                    role: (e.target as HTMLSelectElement).value as
                      | "admin"
                      | "normal"
                  })
                }
                class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
              >
                <option value="normal">Usuário Normal</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div class="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCreateUserModal(false)}
                class="px-4 py-2 text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateUser}
                class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateDataSourceModal && (
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-slate-800 rounded-lg p-6 w-full max-w-md">
            <h3 class="text-lg font-semibold mb-4">Nova Fonte de Dados</h3>
            <div class="space-y-4">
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
            <div class="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCreateDataSourceModal(false)}
                class="px-4 py-2 text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateDataSource}
                class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
