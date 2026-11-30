import { getAuth } from "@/lib/auth/server";

// Proxies Better Auth requests from the browser to Neon Auth (handlers created on first request).
type Handlers = ReturnType<ReturnType<typeof getAuth>["handler"]>;
let handlers: Handlers | null = null;
const route = (m: keyof Handlers) => (req: Request, ctx: unknown) => {
  handlers ??= getAuth().handler();
  return (handlers[m] as (req: Request, ctx: unknown) => Promise<Response>)(req, ctx);
};

export const GET = route("GET");
export const POST = route("POST");
export const PUT = route("PUT");
export const DELETE = route("DELETE");
export const PATCH = route("PATCH");
