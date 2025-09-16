import { db } from "../../../utils/db.ts";
import { verifyJWT, getTokenFromCookie } from "../../../utils/auth.ts";
import { Handlers } from "$fresh/src/server/mod.ts";

async function authenticateUser(
  request: Request
): Promise<{ user: any; isAdmin: boolean } | null> {
  const token = getTokenFromCookie(request);
  if (!token) return null;

  const payload = await verifyJWT(token);
  if (!payload) return null;

  const user = await db.getUserByUsername(payload.name);
  if (!user) return null;

  return {
    user,
    isAdmin: user.role === "admin"
  };
}

export const handler: Handlers = {
  // GET /api/pages/:id - Obtém detalhes de uma página específica
  async GET(req, ctx): Promise<Response> {
    try {
      const auth = await authenticateUser(req);
      if (!auth) {
        return new Response(JSON.stringify({ error: "Acesso negado" }), {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const { id } = ctx.params;
      const page = await db.getPageById(id);

      if (!page) {
        return new Response(
          JSON.stringify({ error: "Página não encontrada" }),
          {
            status: 404,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      // Verificar se o usuário normal tem acesso à página
      if (!auth.isAdmin && !auth.user.accessiblePages.includes(id)) {
        return new Response(
          JSON.stringify({ error: "Acesso negado a esta página" }),
          {
            status: 403,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      return new Response(JSON.stringify(page), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao buscar página:", error);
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

  // PUT /api/pages/:id - Atualiza uma página existente (Admin apenas)
  async PUT(req, ctx): Promise<Response> {
    try {
      const auth = await authenticateUser(req);
      if (!auth || !auth.isAdmin) {
        return new Response(JSON.stringify({ error: "Acesso negado" }), {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const { id } = ctx.params;
      const { title, description, type, content } = await req.json();

      const existingPage = await db.getPageById(id);
      if (!existingPage) {
        return new Response(
          JSON.stringify({ error: "Página não encontrada" }),
          {
            status: 404,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      const updates: any = {};
      if (title) updates.title = title;
      if (description) updates.description = description;
      if (type) updates.type = type;
      if (content !== undefined) updates.content = content;

      const updatedPage = await db.updatePage(id, updates);

      if (!updatedPage) {
        return new Response(
          JSON.stringify({ error: "Erro ao atualizar página" }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      return new Response(JSON.stringify(updatedPage), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao atualizar página:", error);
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

  // DELETE /api/pages/:id - Exclui uma página (Admin apenas)
  async DELETE(req, ctx): Promise<Response> {
    try {
      const auth = await authenticateUser(req);
      if (!auth || !auth.isAdmin) {
        return new Response(JSON.stringify({ error: "Acesso negado" }), {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const { id } = ctx.params;
      const page = await db.getPageById(id);

      if (!page) {
        return new Response(
          JSON.stringify({ error: "Página não encontrada" }),
          {
            status: 404,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      await db.deletePage(id);

      // Remover a página dos acessos dos usuários
      const users = await db.getAllUsers();
      for (const user of users) {
        if (user.accessiblePages.includes(id)) {
          const updatedAccessiblePages = user.accessiblePages.filter(
            (pageId) => pageId !== id
          );
          await db.updateUser(user.id, {
            accessiblePages: updatedAccessiblePages
          });
        }
      }

      return new Response(
        JSON.stringify({ message: "Página excluída com sucesso" }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    } catch (error) {
      console.error("Erro ao excluir página:", error);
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
