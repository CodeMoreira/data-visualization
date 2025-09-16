import { db } from "../../../../utils/db.ts";
import { verifyJWT, getTokenFromCookie } from "../../../../utils/auth.ts";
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
  // POST /api/pages/:id/duplicate - Duplica uma página (Admin apenas)
  async POST(req, ctx): Promise<Response> {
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
      const duplicatedPage = await db.duplicatePage(id);

      if (!duplicatedPage) {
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

      return new Response(JSON.stringify(duplicatedPage), {
        status: 201,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao duplicar página:", error);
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
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }
};
