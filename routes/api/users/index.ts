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
  // GET /api/users - Lista todos os usuários (Admin apenas)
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

      const users = await db.getAllUsers();

      return new Response(JSON.stringify(users), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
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

  // POST /api/users - Cria um novo usuário (Admin apenas)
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

      const { username, password, role, accessiblePages } = await req.json();

      if (!username || !password || !role) {
        return new Response(
          JSON.stringify({
            error: "Username, password e role são obrigatórios"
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

      // Verificar se o usuário já existe
      const existingUser = await db.getUserByUsername(username);
      if (existingUser) {
        return new Response(JSON.stringify({ error: "Usuário já existe" }), {
          status: 409,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }

      const newUser = {
        id: crypto.randomUUID(),
        username,
        password,
        role: role as "admin" | "normal",
        accessiblePages: accessiblePages || []
      };

      await db.addUser(newUser);

      return new Response(
        JSON.stringify({
          id: newUser.id,
          username: newUser.username,
          role: newUser.role,
          accessiblePages: newUser.accessiblePages
        }),
        {
          status: 201,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    } catch (error) {
      console.error("Erro ao criar usuário:", error);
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
