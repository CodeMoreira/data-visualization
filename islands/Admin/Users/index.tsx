import { useState, useEffect } from "preact/hooks";
import { User, Page } from "../../../utils/db.ts";
import UpsertUser from "./upsertUser.tsx";

export default function UsersSection() {
  const [isLoading, setIsLoading] = useState(false);
  const [pages, setPages] = useState<{ id: string; title: string }[]>([]);
  const [openUpsertModal, setOpenUpsertModal] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [editUser, setEditUser] = useState<User | null>(null);

  async function fetchPages() {
    const res = await fetch("/api/pages");
    if (res.ok) {
      const data = (await res.json()) as Page[];
      setPages(data.map(({ id, title }) => ({ id, title })));
    }
  }

  async function fetchUsers() {
    const res = await fetch("/api/users");
    if (res.ok) {
      const users = await res.json();
      setUsers(users);
    }
  }

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      await fetchPages();
      await fetchUsers();
      setIsLoading(false);
    })();
  }, []);

  async function handleDeleteUser(id: string) {
    if (confirm("Tem certeza que deseja excluir este usuário?")) {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        globalThis.location.reload();
      } else {
        alert("Erro ao excluir usuário");
      }
    }
  }

  function handleEditUser(user: User) {
    setEditUser(user);
    setOpenUpsertModal(true);
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <div class="w-full h-full">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold">Usuários</h2>
          <button
            type="button"
            onClick={() => setOpenUpsertModal(true)}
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
                  Senha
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
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {user.password}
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
                      onClick={() => handleEditUser(user)}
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

      <UpsertUser
        pages={pages}
        editUser={editUser}
        open={openUpsertModal}
        setOpen={setOpenUpsertModal}
      />
    </>
  );
}
