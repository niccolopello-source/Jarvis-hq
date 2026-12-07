import {
  collectionReady,
  handleAdminGet,
  handleAdminPatch,
  readEnv,
  type FeedbackRepository,
  type JsonResponse,
} from "../../src/lib/pivot/feedback-server";
import { neonRepository } from "../../src/lib/pivot/feedback-db-neon";

export const config = { runtime: "nodejs" };

let repoPromise: Promise<FeedbackRepository> | null = null;

async function repo(): Promise<FeedbackRepository | null> {
  const env = readEnv();
  if (!collectionReady(env) || !env.DATABASE_URL) return null;
  if (!repoPromise) repoPromise = neonRepository(env.DATABASE_URL);
  return repoPromise;
}

export default async function handler(
  req: { method?: string; headers: Record<string, string | undefined>; url?: string; body?: unknown },
  res: { status: (n: number) => { json: (b: unknown) => void; send: (b: unknown) => void }; setHeader: (k: string, v: string) => void },
) {
  const env = readEnv();
  const store = await repo();
  const authorization = req.headers.authorization ?? req.headers.Authorization;
  let result: JsonResponse;
  if (req.method === "GET" || req.method === "HEAD") {
    const url = new URL(req.url ?? "/api/feedback/admin", "http://localhost");
    result = await handleAdminGet(authorization, store, env, url.searchParams);
  } else if (req.method === "PATCH") {
    result = await handleAdminPatch(authorization, store, env, req.body ?? {});
  } else {
    res.setHeader("allow", "GET, PATCH");
    res.status(405).json({ ok: false, reason: "method" });
    return;
  }
  for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value);
  if (typeof result.body === "string") {
    res.status(result.status).send(result.body);
    return;
  }
  res.status(result.status).json(result.body);
}
