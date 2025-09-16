import { create, verify, getNumericDate } from "djwt";
import { hash, compare } from "bcrypt";

const secretRaw = new TextEncoder().encode(
  Deno.env.get("JWT_SECRET") || "fallback_secret"
);
let JWT_SECRET: CryptoKey | null = null;
async function getJwtKey(): Promise<CryptoKey> {
  if (!JWT_SECRET) {
    JWT_SECRET = await crypto.subtle.importKey(
      "raw",
      secretRaw,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"]
    );
  }
  return JWT_SECRET;
}

export interface JWTPayload {
  name: string;
  exp: number;
}

export async function hashPassword(password: string): Promise<string> {
  return await hash(password);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return await compare(password, hashedPassword);
}

export async function createJWT(name: string): Promise<string> {
  const payload = {
    name,
    exp: getNumericDate(60 * 60 * 24 * 7) // 7 dias
  };
  const key = await getJwtKey();
  return await create({ alg: "HS256", typ: "JWT" }, payload, key);
}

export async function verifyJWT(token: string): Promise<JWTPayload | null> {
  try {
    const key = await getJwtKey();
    const payload = await verify(token, key);
    // Check required fields
    if (
      typeof payload === "object" &&
      payload !== null &&
      "name" in payload &&
      "exp" in payload
    ) {
      return payload as unknown as JWTPayload;
    }
    return null;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(request: Request): string | null {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.substring(7);
}

export function getTokenFromCookie(request: Request): string | null {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";").map((c) => c.trim());
  const authCookie = cookies.find((c) => c.startsWith("auth="));

  if (!authCookie) return null;

  return authCookie.split("=")[1];
}
