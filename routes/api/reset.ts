import { Handlers } from "$fresh/server.ts";
import { db } from "../../utils/db.ts";

export const handler: Handlers = {
  async GET() {
    try {
      await db.reset();
      return new Response(null, { status: 200 });
    } catch (_) {
      return new Response(null, { status: 500 });
    }
  }
};
