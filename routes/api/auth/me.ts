import { db } from "../../../utils/db.ts";
import { verifyJWT, getTokenFromCookie } from "../../../utils/auth.ts";
import { Handlers } from "$fresh/src/server/mod.ts";

export const handler: Handlers = {
  async GET(req, _ctx): Promise<Response> {
    try {
      const token = getTokenFromCookie(req);
      if (!token) {
        return new Response(JSON.stringify({ error: "Token não encontrado" }), {
          status: 401,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const payload = await verifyJWT(token);
      if (!payload) {
        return new Response(JSON.stringify({ error: "Token inválido" }), {
          status: 401,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const user = await db.getUserByUsername(payload.name);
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
      console.error("Erro ao verificar usuário:", error);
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
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }
};
