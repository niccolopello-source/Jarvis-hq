import {
  collectionReady,
  handleFeedbackPost,
  readEnv,
  type FeedbackRepository,
  type JsonResponse,
} from "../src/lib/pivot/feedback-server";
import { neonRepository } from "../src/lib/pivot/feedback-db-neon";

export const config = { runtime: "nodejs" };

let repoPromise: Promise<FeedbackRepository> | null = null;

async function repo(): Promise<FeedbackRepository | null> {
  const env = readEnv();
  if (!collectionReady(env) || !env.DATABASE_URL) return null;
  if (!repoPromise) repoPromise = neonRepository(env.DATABASE_URL);
  return repoPromise;
}

export default async function handler(req: { method?: string; headers: Record<string, string | undefined>; body?: unknown }, res: { status: (n: number) => { json: (b: unknown) => void; send: (b: unknown) => void }; setHeader: (k: string, v: string) => void }) {
  if (req.method !== "POST") {
    res.setHeader("allow", "POST");
    res.status(405).json({ ok: false, reason: "method" });
    return;
  }
  const store = await repo();
  const result = await handleFeedbackPost(req.body ?? {}, store, readEnv(), Date.now());
  send(res, result);
}

function send(res: { status: (n: number) => { json: (b: unknown) => void; send: (b: unknown) => void }; setHeader: (k: string, v: string) => void }, result: JsonResponse) {
  for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value);
  if (typeof result.body === "string") {
    res.status(result.status).send(result.body);
    return;
  }
  res.status(result.status).json(result.body);
}
