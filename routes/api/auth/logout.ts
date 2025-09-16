import { Handlers } from "$fresh/src/server/mod.ts";

export const handler: Handlers = {
  async POST(_req, _ctx): Promise<Response> {
    const response = new Response(
      JSON.stringify({ message: "Logout realizado com sucesso" }),
      {
        status: 200,
        headers: { 
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      }
    );

    // Limpar cookie de autenticação
    response.headers.set(
      "Set-Cookie",
      "auth=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Path=/"
    );

    return response;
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

