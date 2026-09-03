// GraphQL "context" = an object built fresh for EVERY request and handed to
// every resolver. It's how resolvers know who is asking. Here we parse the
// Authorization header once per request and attach the logged-in user (or null).
import type { IncomingMessage } from "node:http";
import { prisma } from "./db.js";
import { verifyToken } from "./auth.js";
import type { User } from "./generated/prisma/client.js";

export interface Context {
  user: User | null;
}

export async function buildContext(req: IncomingMessage): Promise<Context> {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return { user: null };

  const userId = verifyToken(token);
  if (!userId) return { user: null };

  const user = await prisma.user.findUnique({ where: { id: userId } });
  return { user };
}

/** Helper for resolvers that require login. Throws a GraphQL-friendly error. */
export function requireUser(ctx: Context): User {
  if (!ctx.user) throw new Error("Not authenticated");
  return ctx.user;
}
