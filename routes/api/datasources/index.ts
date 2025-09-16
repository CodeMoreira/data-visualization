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
  // GET /api/datasources - Lista todas as fontes de dados (Admin apenas)
  async GET(req, _ctx): Promise<Response> {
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

      const dataSources = await db.getAllDataSources();

      return new Response(JSON.stringify(dataSources), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao buscar fontes de dados:", error);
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

  // POST /api/datasources - Cria uma nova fonte de dados (Admin apenas)
  async POST(req, _ctx): Promise<Response> {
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

      const { title, fetchUrl } = await req.json();

      if (!title || !fetchUrl) {
        return new Response(
          JSON.stringify({ error: "Title e fetchUrl são obrigatórios" }),
          {
            status: 400,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*"
            }
          }
        );
      }

      // Validar se a URL é válida
      try {
        new URL(fetchUrl);
      } catch {
        return new Response(JSON.stringify({ error: "URL inválida" }), {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const newDataSource = {
        id: crypto.randomUUID(),
        title,
        fetchUrl
      };

      await db.addDataSource(newDataSource);

      return new Response(JSON.stringify(newDataSource), {
        status: 201,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao criar fonte de dados:", error);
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
