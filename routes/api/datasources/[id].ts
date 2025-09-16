import { db } from "../../../utils/db.ts";
import { verifyJWT, getTokenFromCookie } from "../../../utils/auth.ts";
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
  // GET /api/datasources/:id - Obtém detalhes de uma fonte de dados específica (Admin apenas)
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
      const dataSource = await db.getDataSourceById(id);

      if (!dataSource) {
        return new Response(
          JSON.stringify({ error: "Fonte de dados não encontrada" }),
          {
            status: 404,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      return new Response(JSON.stringify(dataSource), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao buscar fonte de dados:", error);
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

  // PUT /api/datasources/:id - Atualiza uma fonte de dados existente (Admin apenas)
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
      const { title, fetchUrl } = await req.json();

      const existingDataSource = await db.getDataSourceById(id);
      if (!existingDataSource) {
        return new Response(
          JSON.stringify({ error: "Fonte de dados não encontrada" }),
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
      if (fetchUrl) {
        // Validar se a URL é válida
        try {
          new URL(fetchUrl);
          updates.fetchUrl = fetchUrl;
        } catch {
          return new Response(JSON.stringify({ error: "URL inválida" }), {
            status: 400,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          });
        }
      }

      const updatedDataSource = await db.updateDataSource(id, updates);

      if (!updatedDataSource) {
        return new Response(
          JSON.stringify({ error: "Erro ao atualizar fonte de dados" }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      return new Response(JSON.stringify(updatedDataSource), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao atualizar fonte de dados:", error);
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

  // DELETE /api/datasources/:id - Exclui uma fonte de dados (Admin apenas)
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
      const dataSource = await db.getDataSourceById(id);

      if (!dataSource) {
        return new Response(
          JSON.stringify({ error: "Fonte de dados não encontrada" }),
          {
            status: 404,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      await db.deleteDataSource(id);

      return new Response(
        JSON.stringify({ message: "Fonte de dados excluída com sucesso" }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    } catch (error) {
      console.error("Erro ao excluir fonte de dados:", error);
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
