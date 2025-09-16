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
  // GET /api/pages - Lista páginas (Admin: todas, Usuário Normal: apenas acessíveis)
  async GET(req, _ctx): Promise<Response> {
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

      let pages;
      if (auth.isAdmin) {
        pages = await db.getAllPages();
      } else {
        pages = await db.getPagesByIds(auth.user.accessiblePages);
      }

      return new Response(JSON.stringify(pages), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao buscar páginas:", error);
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

  // POST /api/pages - Cria uma nova página (Admin apenas)
  async POST(req, _ctx): Promise<Response> {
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

      const { title, description, type, content } = await req.json();

      if (!title || !description || !type) {
        return new Response(
          JSON.stringify({
            error: "Title, description e type são obrigatórios"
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

      // Verificar se existem data sources se o tipo for visualização
      if (type === "visualization") {
        const dataSources = await db.getAllDataSources();
        if (dataSources.length === 0) {
          return new Response(
            JSON.stringify({
              error:
                "Não é possível criar páginas de visualização sem fontes de dados"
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
      }

      const newPage = {
        id: crypto.randomUUID(),
        title,
        description,
        type: type as "visualization" | "external_link",
        content:
          content ||
          (type === "visualization"
            ? JSON.stringify({ charts: [], textBlocks: [], alignedBoxes: [] })
            : "")
      };

      await db.addPage(newPage);

      return new Response(JSON.stringify(newPage), {
        status: 201,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao criar página:", error);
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
