import { db } from "../../../utils/db.ts";
import { createJWT } from "../../../utils/auth.ts";
import { Handlers } from "$fresh/src/server/mod.ts";

export const handler: Handlers = {
  async POST(req, _ctx): Promise<Response> {
    try {
      const { username, password } = await req.json();

      if (!username || !password) {
        return new Response(
          JSON.stringify({ error: "Username e password são obrigatórios" }),
          {
            status: 400,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
              "Access-Control-Allow-Methods": "POST, OPTIONS",
              "Access-Control-Allow-Headers": "Content-Type, Authorization"
            }
          }
        );
      }

      // Buscar usuário
      const user = await db.getUserByUsername(username);
      if (!user) {
        return new Response(
          JSON.stringify({ error: "Credenciais inválidas" }),
          {
            status: 401,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
              "Access-Control-Allow-Methods": "POST, OPTIONS",
              "Access-Control-Allow-Headers": "Content-Type, Authorization"
            }
          }
        );
      }

      // Verificar senha
      const isValidPassword = password === user.password;
      if (!isValidPassword) {
        return new Response(
          JSON.stringify({ error: "Credenciais inválidas" }),
          {
            status: 401,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
              "Access-Control-Allow-Methods": "POST, OPTIONS",
              "Access-Control-Allow-Headers": "Content-Type, Authorization"
            }
          }
        );
      }

      // Criar JWT
      const token = await createJWT(user.username);

      const response = new Response(
        JSON.stringify({
          token,
          user: {
            id: user.id,
            username: user.username,
            role: user.role,
            accessiblePages: user.accessiblePages
          }
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization"
          }
        }
      );

      // Definir cookie httpOnly
      response.headers.set(
        "Set-Cookie",
        `auth=${token}; HttpOnly; Secure; SameSite=Strict; Max-Age=${
          60 * 60 * 24 * 7
        }; Path=/`
      );

      return response;
    } catch (error) {
      console.error("Erro no login:", error);
      return new Response(
        JSON.stringify({ error: "Erro interno do servidor" }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization"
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
