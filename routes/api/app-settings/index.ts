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
  // GET /api/app-settings - Obtém as configurações da aplicação (Todos os usuários autenticados)
  async GET(_req, _ctx): Promise<Response> {
    try {
      const settings = await db.getAppSettings();

      return new Response(
        JSON.stringify(settings || { appTitle: "Empresa", language: "pt-BR" }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    } catch (error) {
      console.error("Erro ao buscar configurações da aplicação:", error);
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

  // PUT /api/app-settings - Atualiza as configurações da aplicação (Admin apenas)
  async PUT(req, _ctx): Promise<Response> {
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

      const { appTitle, language } = await req.json();

      const updates: any = {};
      if (appTitle) updates.appTitle = appTitle;
      if (language) updates.language = language;

      if (Object.keys(updates).length === 0) {
        return new Response(
          JSON.stringify({
            error: "Nenhuma configuração fornecida para atualização"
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

      const updatedSettings = await db.updateAppSettings(updates);

      return new Response(JSON.stringify(updatedSettings), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao atualizar configurações da aplicação:", error);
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
        "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }
};
