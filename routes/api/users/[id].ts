import { db } from "../../../utils/db.ts";
import {
  hashPassword,
  verifyJWT,
  getTokenFromCookie
} from "../../../utils/auth.ts";
import { Handlers } from "$fresh/src/server/mod.ts";

async function authenticateAdmin(request: Request): Promise<boolean> {
  const token = getTokenFromCookie(request);
  if (!token) return false;

  const payload = await verifyJWT(token);
  if (!payload) return false;

  const user = await db.getUserByUsername(payload.name);
  return user?.role === "admin";
}

export const handler: Handlers = {
  // GET /api/users/:id - Obtém detalhes de um usuário específico (Admin apenas)
  async GET(req, ctx): Promise<Response> {
    try {
      const isAdmin = await authenticateAdmin(req);
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Acesso negado" }), {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const { id } = ctx.params;
      const user = await db.getUserById(id);

      if (!user) {
        return new Response(
          JSON.stringify({ error: "Usuário não encontrado" }),
          {
            status: 404,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      return new Response(
        JSON.stringify({
          id: user.id,
          username: user.username,
          role: user.role,
          accessiblePages: user.accessiblePages
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
      return new Response(
        JSON.stringify({ error: "Erro interno do servidor" }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }
  },

  // PUT /api/users/:id - Atualiza um usuário existente (Admin apenas)
  async PUT(req, ctx): Promise<Response> {
    try {
      const isAdmin = await authenticateAdmin(req);
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Acesso negado" }), {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const { id } = ctx.params;
      const { username, password, role, accessiblePages } = await req.json();

      const existingUser = await db.getUserById(id);
      if (!existingUser) {
        return new Response(
          JSON.stringify({ error: "Usuário não encontrado" }),
          {
            status: 404,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      // Verificar se o novo username já existe (se foi alterado)
      if (username && username !== existingUser.username) {
        const userWithSameUsername = await db.getUserByUsername(username);
        if (userWithSameUsername) {
          return new Response(JSON.stringify({ error: "Username já existe" }), {
            status: 409,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          });
        }
      }

      const updates: any = {};
      if (username) updates.username = username;
      if (password) updates.passwordHash = await hashPassword(password);
      if (role) updates.role = role;
      if (accessiblePages !== undefined)
        updates.accessiblePages = accessiblePages;

      const updatedUser = await db.updateUser(id, updates);

      if (!updatedUser) {
        return new Response(
          JSON.stringify({ error: "Erro ao atualizar usuário" }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      return new Response(
        JSON.stringify({
          id: updatedUser.id,
          username: updatedUser.username,
          role: updatedUser.role,
          accessiblePages: updatedUser.accessiblePages
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      return new Response(
        JSON.stringify({ error: "Erro interno do servidor" }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }
  },

  // DELETE /api/users/:id - Exclui um usuário (Admin apenas)
  async DELETE(req, ctx): Promise<Response> {
    try {
      const isAdmin = await authenticateAdmin(req);
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Acesso negado" }), {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const { id } = ctx.params;
      const user = await db.getUserById(id);

      if (!user) {
        return new Response(
          JSON.stringify({ error: "Usuário não encontrado" }),
          {
            status: 404,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      // Não permitir excluir o próprio usuário admin
      const token = getTokenFromCookie(req);
      const payload = await verifyJWT(token!);
      if (payload && user.username === payload.name) {
        return new Response(
          JSON.stringify({
            error: "Não é possível excluir seu próprio usuário"
          }),
          {
            status: 400,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      await db.deleteUser(id);

      return new Response(
        JSON.stringify({ message: "Usuário excluído com sucesso" }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    } catch (error) {
      console.error("Erro ao excluir usuário:", error);
      return new Response(
        JSON.stringify({ error: "Erro interno do servidor" }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }
  },

  async OPTIONS(_req, _ctx): Promise<Response> {
    return new Response(null, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }
};
