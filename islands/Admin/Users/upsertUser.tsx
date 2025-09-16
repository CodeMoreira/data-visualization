import { User } from "../../../utils/db.ts";
import { useEffect, useState } from "preact/hooks";
import { MultSelect } from "../../components/MultSelect.tsx";

interface UpsertUserProps {
  pages: { id: string; title: string }[];
  editUser: User | null;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const defaultUser: Omit<User, "id"> = {
  username: "",
  password: "",
  role: "normal",
  accessiblePages: []
};

export default function UpsertUser({
  pages,
  editUser,
  open,
  setOpen
}: UpsertUserProps) {
  const [newUser, setNewUser] = useState<Omit<User, "id">>(defaultUser);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editUser) {
      setNewUser(editUser);
    }
  }, [editUser]);

  async function handleCreateUser() {
    if (!newUser.username || !newUser.password) return;

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser)
      });
      const data = await res.json();

      if (res.ok) {
        globalThis.location.reload();
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error("Erro ao criar usuário:", error);
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Erro ao criar usuário");
      }
    }
  }

  async function handleUpdateUser() {
    if (!newUser.username || !newUser.password) return;

    try {
      const res = await fetch(`/api/users/${editUser?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser)
      });
      const data = await res.json();

      if (res.ok) {
        globalThis.location.reload();
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Erro ao atualizar usuário");
      }
    }
  }

  function handleSubmit() {
    if (editUser) {
      handleUpdateUser();
    } else {
      handleCreateUser();
    }
  }

  if (!open) return null;

  return (
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-slate-800 rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-semibold mb-4">Novo Usuário</h3>
        <div class="space-y-4">
          <div>
            <h4 class="text-sm font-semibold mb-2">Nome de usuário</h4>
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
          </div>

          <div>
            <h4 class="text-sm font-semibold mb-2">Senha</h4>
            <input
              type="text"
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
          </div>

          <div>
            <h4 class="text-sm font-semibold mb-2">Tipo de usuário</h4>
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

          <div>
            <h4 class="text-sm font-semibold mb-2">Pginas acessíveis</h4>
            <MultSelect
              options={pages.map((page) => ({
                value: page.id,
                label: page.title
              }))}
              selected={newUser.accessiblePages}
              onChange={(pages) =>
                setNewUser({ ...newUser, accessiblePages: pages })
              }
            />
          </div>

          {error && <p class="text-red-500 mt-2">{error}</p>}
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
