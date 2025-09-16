import { appSettings } from "../../utils/appSettings.ts";

export default function AdminSidebar() {
  const handleLogout = () => {
    globalThis.location.href = "/logout";
  };

  return (
    <div class="w-64 h-full bg-slate-800 border-r border-slate-700 flex flex-col justify-between">
      <div class="p-6 flex flex-col gap-8">
        <div class="flex flex-col gap-1">
          <h1 class="text-xl font-bold text-white">
            {appSettings.value.appTitle}
          </h1>
          <p class="text-sm text-slate-400">Admin Dashboard</p>
        </div>
        <nav class="flex flex-col gap-1">
          <a
            href="/admin/pages"
            class="w-full text-left px-6 py-3 text-sm font-medium transition-colors text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            📊 Páginas
          </a>
          <a
            href="/admin/users"
            class="w-full text-left px-6 py-3 text-sm font-medium transition-colors text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            👥 Usuários
          </a>
          <a
            href="/admin/datasources"
            class="w-full text-left px-6 py-3 text-sm font-medium transition-colors text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            🔗 Fontes de Dados
          </a>
          <a
            href="/admin/settings"
            class="w-full text-left px-6 py-3 text-sm font-medium transition-colors text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            ⚙️ Configurações
          </a>
        </nav>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        class="w-full px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
      >
        🚪 Sair
      </button>
    </div>
  );
}
