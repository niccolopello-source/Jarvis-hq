import {
  collectionReady,
  handleSummaryGet,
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

export default async function handler(_req: { method?: string }, res: { status: (n: number) => { json: (b: unknown) => void; send: (b: unknown) => void }; setHeader: (k: string, v: string) => void }) {
  if (_req.method && _req.method !== "GET" && _req.method !== "HEAD") {
    res.setHeader("allow", "GET");
    res.status(405).json({ ok: false, reason: "method" });
    return;
  }
  const store = await repo();
  const result: JsonResponse = await handleSummaryGet(store, readEnv());
  for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value);
  res.status(result.status).json(result.body);
}
