import { useRef, useState, useEffect } from "preact/hooks";

export default function LoginForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [appTitle, setAppTitle] = useState("Empresa");

  // Buscar o título da aplicação
  useEffect(() => {
    async function fetchAppSettings() {
      try {
        const res = await fetch("/api/app-settings");
        if (res.ok) {
          const settings = await res.json();
          setAppTitle(settings.appTitle || "Empresa");
        }
      } catch (error) {
        console.error("Erro ao buscar configurações:", error);
      }
    }
    fetchAppSettings();
  }, []);

  async function handleSubmit(e: Event) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = formRef.current;
    if (!form) return;

    const formData = new FormData(form);
    const username = formData.get("username");
    const password = formData.get("password");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (res.ok) {
        // Armazenar informações do usuário no localStorage
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);

        // Redirecionar baseado no role do usuário
        if (data.user.role === "admin") {
          globalThis.location.href = "/admin/pages";
        } else {
          globalThis.location.href = "/user/dashboard";
        }
      } else {
        setError(data.error || "Erro ao fazer login");
      }
    } catch {
      setError("Erro de conexão");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div class="w-full max-w-md space-y-8 p-8 bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-700/50">
        <div class="text-center">
          <div class="mb-6">
            <div class="w-16 h-16 mx-auto bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4">
              <svg
                class="w-8 h-8 text-white"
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
            <p class="text-sm text-slate-400 mb-2">data visualization</p>
            <h2 class="text-3xl font-bold text-white">{appTitle}</h2>
          </div>
        </div>

        <form ref={formRef} class="space-y-6" onSubmit={handleSubmit}>
          <div class="space-y-4">
            <div>
              <label
                for="username"
                class="block text-sm font-medium text-slate-300 mb-2"
              >
                Usuário
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                class="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                placeholder="Digite seu usuário"
                disabled={loading}
              />
            </div>

            <div>
              <label
                for="password"
                class="block text-sm font-medium text-slate-300 mb-2"
              >
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                class="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                placeholder="Digite sua senha"
                disabled={loading}
              />
            </div>
          </div>

          {error && (
            <div class="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p class="text-red-400 text-sm text-center">{error}</p>
            </div>
          )}

          <button
            type="submit"
            class="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? (
              <div class="flex items-center justify-center">
                <svg
                  class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Entrando...
              </div>
            ) : (
              "Entrar"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
