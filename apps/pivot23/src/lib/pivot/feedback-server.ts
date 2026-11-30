/**
 * Server-side Feedback handlers. Same-origin only. No review text ever leaves
 * the admin path. DATABASE_URL and FEEDBACK_READ_TOKEN are read at runtime
 * from the process environment: they must never be prefixed with VITE_ or
 * imported in client components, and they must never be written to logs.
 *
 * Collection is inert until DATABASE_URL is set and FLAGS.feedbackSubmit is
 * turned on in a later, explicit publish. This module does not create a Neon
 * project or a Vercel variable on its own.
 */
import { timingSafeEqual, createHash } from "node:crypto";
import {
  REVIEW_MAX,
  STAR_EDIT_MS,
  isFeedbackStars,
  type FeedbackCareerSummary,
  type FeedbackStars,
} from "./feedback.ts";
import { FEEDBACK_PUBLIC_THRESHOLD } from "./feedback-server-constants.ts";

export { FEEDBACK_PUBLIC_THRESHOLD };
export const SUMMARY_CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=3600";
export const ADMIN_CACHE_CONTROL = "private, no-store";

const FORBIDDEN_BODY_KEYS = [
  "name",
  "playerName",
  "careerId",
  "seed",
  "email",
  "phone",
  "address",
  "password",
  "token",
];

const ALLOWED_BODY_KEYS = new Set([
  "stars",
  "review",
  "lang",
  "engineVersion",
  "careerSummary",
  "updatedAt",
  "deviceId",
  "trap",
]);

const LANGS = new Set(["it", "en", "es", "zh"]);

export type FeedbackEnv = {
  DATABASE_URL?: string;
  FEEDBACK_READ_TOKEN?: string;
  FEEDBACK_PUBLIC_THRESHOLD?: string;
};

export type StoredFeedback = {
  id: string;
  deviceId: string;
  stars: FeedbackStars;
  review: string;
  lang: string;
  engineVersion: string;
  seasons: number | null;
  titles: number | null;
  peak: number | null;
  difficulty: string | null;
  role: string | null;
  simulated: boolean;
  hidden: boolean;
  createdAt: number;
  updatedAt: number;
  starsEditedAt: number | null;
};

export type AdminFilters = {
  lang?: string;
  stars?: number;
  from?: number;
  to?: number;
  hasReview?: boolean;
  hidden?: "exclude" | "only" | "all";
};

export type JsonResponse = {
  status: number;
  body: unknown;
  headers: Record<string, string>;
};

export interface FeedbackRepository {
  getByDeviceId(deviceId: string): Promise<StoredFeedback | null>;
  upsert(row: StoredFeedback): Promise<void>;
  stats(): Promise<{ n: number; starSum: number }>;
  list(filters: AdminFilters): Promise<StoredFeedback[]>;
  setHidden(id: string, hidden: boolean): Promise<StoredFeedback | null>;
}

export function readEnv(source: FeedbackEnv | NodeJS.ProcessEnv = process.env): FeedbackEnv {
  return {
    DATABASE_URL: emptyToUndef(source.DATABASE_URL),
    FEEDBACK_READ_TOKEN: emptyToUndef(source.FEEDBACK_READ_TOKEN),
    FEEDBACK_PUBLIC_THRESHOLD: emptyToUndef(source.FEEDBACK_PUBLIC_THRESHOLD),
  };
}

function emptyToUndef(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

export function publicThreshold(env: FeedbackEnv): number {
  const raw = env.FEEDBACK_PUBLIC_THRESHOLD;
  if (!raw) return FEEDBACK_PUBLIC_THRESHOLD;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > 10_000) return FEEDBACK_PUBLIC_THRESHOLD;
  return n;
}

export function collectionReady(env: FeedbackEnv): boolean {
  return Boolean(env.DATABASE_URL);
}

export function json(status: number, body: unknown, headers: Record<string, string> = {}): JsonResponse {
  return {
    status,
    body,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  };
}

/** Compare bearer tokens without leaking them. Length differences are hashed first. */
export function bearerMatches(header: string | null | undefined, expected: string | undefined): boolean {
  if (!expected) return false;
  const raw = (header ?? "").trim();
  const got = raw.toLowerCase().startsWith("bearer ") ? raw.slice(7).trim() : "";
  if (!got) return false;
  const a = createHash("sha256").update(got).digest();
  const b = createHash("sha256").update(expected).digest();
  return a.length === b.length && timingSafeEqual(a, b);
}

export function memoryRepository(seed: StoredFeedback[] = []): FeedbackRepository {
  const rows = new Map<string, StoredFeedback>();
  for (const row of seed) rows.set(row.id, { ...row });
  return {
    async getByDeviceId(deviceId) {
      for (const row of rows.values()) if (row.deviceId === deviceId) return { ...row };
      return null;
    },
    async upsert(row) {
      const previous = [...rows.values()].find((r) => r.deviceId === row.deviceId);
      if (previous) rows.delete(previous.id);
      rows.set(row.id, { ...row });
    },
    async stats() {
      let n = 0;
      let starSum = 0;
      for (const row of rows.values()) {
        if (row.hidden) continue;
        n += 1;
        starSum += row.stars;
      }
      return { n, starSum };
    },
    async list(filters) {
      return [...rows.values()]
        .filter((row) => matchFilters(row, filters))
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map((row) => ({ ...row }));
    },
    async setHidden(id, hidden) {
      const row = rows.get(id);
      if (!row) return null;
      const next = { ...row, hidden };
      rows.set(id, next);
      return { ...next };
    },
  };
}

function matchFilters(row: StoredFeedback, filters: AdminFilters): boolean {
  if (filters.lang && row.lang !== filters.lang) return false;
  if (filters.stars != null && row.stars !== filters.stars) return false;
  if (filters.from != null && row.updatedAt < filters.from) return false;
  if (filters.to != null && row.updatedAt > filters.to) return false;
  if (filters.hasReview === true && !row.review.trim()) return false;
  if (filters.hasReview === false && row.review.trim()) return false;
  const hidden = filters.hidden ?? "exclude";
  if (hidden === "exclude" && row.hidden) return false;
  if (hidden === "only" && !row.hidden) return false;
  return true;
}

export async function handleSummaryGet(repo: FeedbackRepository | null, env: FeedbackEnv): Promise<JsonResponse> {
  const threshold = publicThreshold(env);
  const cache = { "cache-control": SUMMARY_CACHE_CONTROL };
  if (!repo || !collectionReady(env)) {
    return json(200, { ok: true, visible: false, reason: "collect-off", threshold }, cache);
  }
  try {
    const { n, starSum } = await repo.stats();
    if (n < threshold) {
      return json(200, { ok: true, visible: false, reason: n === 0 ? "empty" : "below-threshold", threshold }, cache);
    }
    const average = Math.round((starSum / n) * 10) / 10;
    return json(200, { ok: true, visible: true, average, count: n, threshold }, cache);
  } catch {
    return json(200, { ok: true, visible: false, reason: "error", threshold }, cache);
  }
}

export async function handleFeedbackPost(
  raw: unknown,
  repo: FeedbackRepository | null,
  env: FeedbackEnv,
  now: number,
): Promise<JsonResponse> {
  if (!repo || !collectionReady(env)) {
    return json(503, { ok: false, reason: "collect-off" });
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return json(400, { ok: false, reason: "invalid" });
  }
  const body = raw as Record<string, unknown>;
  for (const key of Object.keys(body)) {
    if (!ALLOWED_BODY_KEYS.has(key) || FORBIDDEN_BODY_KEYS.includes(key)) {
      return json(400, { ok: false, reason: "invalid" });
    }
  }
  for (const banned of FORBIDDEN_BODY_KEYS) {
    if (banned in body) return json(400, { ok: false, reason: "invalid" });
  }
  const trap = typeof body.trap === "string" ? body.trap.trim() : "";
  if (trap.length > 0) {
    return json(200, { ok: true, stored: "ignored" });
  }
  if (!isFeedbackStars(body.stars)) return json(400, { ok: false, reason: "invalid" });
  if (typeof body.review !== "string" || body.review.trim().length > REVIEW_MAX) {
    return json(400, { ok: false, reason: "invalid" });
  }
  if (typeof body.lang !== "string" || !LANGS.has(body.lang)) {
    return json(400, { ok: false, reason: "invalid" });
  }
  if (typeof body.deviceId !== "string" || !isSafeDeviceId(body.deviceId)) {
    return json(400, { ok: false, reason: "invalid" });
  }
  if (typeof body.engineVersion !== "string" || body.engineVersion.length > 40) {
    return json(400, { ok: false, reason: "invalid" });
  }
  const summary = parseSummary(body.careerSummary);
  if (summary === "invalid") return json(400, { ok: false, reason: "invalid" });
  const review = body.review.replace(/\s+/g, " ").trim().slice(0, REVIEW_MAX);
  const previous = await repo.getByDeviceId(body.deviceId);
  const starChange = previous?.stars !== body.stars;
  if (starChange) {
    const gate = starEditGate(previous, now);
    if (!gate.ok) return json(409, { ok: false, reason: "locked", nextAt: gate.nextAt });
  }
  const row: StoredFeedback = {
    id: previous?.id ?? newRowId(now),
    deviceId: body.deviceId,
    stars: body.stars,
    review,
    lang: body.lang,
    engineVersion: body.engineVersion,
    seasons: summary?.seasons ?? null,
    titles: summary?.titles ?? null,
    peak: summary?.peak ?? null,
    difficulty: summary?.difficulty ?? null,
    role: summary?.role ?? null,
    simulated: summary?.simulated === true,
    hidden: previous?.hidden ?? false,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
    starsEditedAt: starChange ? now : previous?.starsEditedAt ?? now,
  };
  await repo.upsert(row);
  return json(200, { ok: true, stored: "remote" });
}

export async function handleAdminGet(
  authorization: string | null | undefined,
  repo: FeedbackRepository | null,
  env: FeedbackEnv,
  query: URLSearchParams,
): Promise<JsonResponse> {
  const auth = authorizeAdmin(authorization, env);
  if (auth) return auth;
  if (!repo || !collectionReady(env)) return json(503, { ok: false, reason: "collect-off" }, { "cache-control": ADMIN_CACHE_CONTROL });
  const filters = parseAdminFilters(query);
  const rows = await repo.list(filters);
  const publicRows = rows.map(toAdminView);
  const format = (query.get("format") ?? "json").toLowerCase();
  if (format === "csv") {
    return {
      status: 200,
      body: toCsv(publicRows),
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "cache-control": ADMIN_CACHE_CONTROL,
        "content-disposition": "attachment; filename=\"feedback.csv\"",
      },
    };
  }
  return json(200, { ok: true, rows: publicRows }, { "cache-control": ADMIN_CACHE_CONTROL });
}

export async function handleAdminPatch(
  authorization: string | null | undefined,
  repo: FeedbackRepository | null,
  env: FeedbackEnv,
  raw: unknown,
): Promise<JsonResponse> {
  const auth = authorizeAdmin(authorization, env);
  if (auth) return auth;
  if (!repo || !collectionReady(env)) return json(503, { ok: false, reason: "collect-off" }, { "cache-control": ADMIN_CACHE_CONTROL });
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return json(400, { ok: false, reason: "invalid" });
  const body = raw as { id?: unknown; hidden?: unknown };
  if (typeof body.id !== "string" || !body.id || typeof body.hidden !== "boolean") {
    return json(400, { ok: false, reason: "invalid" });
  }
  const row = await repo.setHidden(body.id, body.hidden);
  if (!row) return json(404, { ok: false, reason: "missing" }, { "cache-control": ADMIN_CACHE_CONTROL });
  return json(200, { ok: true, row: toAdminView(row) }, { "cache-control": ADMIN_CACHE_CONTROL });
}

function authorizeAdmin(authorization: string | null | undefined, env: FeedbackEnv): JsonResponse | null {
  if (!env.FEEDBACK_READ_TOKEN) {
    return json(503, { ok: false, reason: "token-missing" }, { "cache-control": ADMIN_CACHE_CONTROL });
  }
  if (!bearerMatches(authorization, env.FEEDBACK_READ_TOKEN)) {
    return json(401, { ok: false, reason: "unauthorized" }, { "cache-control": ADMIN_CACHE_CONTROL });
  }
  return null;
}

export type AdminView = {
  id: string;
  devicePrefix: string;
  stars: FeedbackStars;
  review: string;
  lang: string;
  engineVersion: string;
  seasons: number | null;
  titles: number | null;
  peak: number | null;
  difficulty: string | null;
  role: string | null;
  simulated: boolean;
  hidden: boolean;
  createdAt: number;
  updatedAt: number;
  starsEditedAt: number | null;
};

function toAdminView(row: StoredFeedback): AdminView {
  return {
    id: row.id,
    devicePrefix: row.deviceId.slice(0, 8),
    stars: row.stars,
    review: row.review,
    lang: row.lang,
    engineVersion: row.engineVersion,
    seasons: row.seasons,
    titles: row.titles,
    peak: row.peak,
    difficulty: row.difficulty,
    role: row.role,
    simulated: row.simulated,
    hidden: row.hidden,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    starsEditedAt: row.starsEditedAt,
  };
}

function toCsv(rows: AdminView[]): string {
  const headers = [
    "id",
    "updatedAt",
    "stars",
    "review",
    "lang",
    "engineVersion",
    "seasons",
    "titles",
    "peak",
    "difficulty",
    "role",
    "simulated",
    "hidden",
    "devicePrefix",
  ];
  const lines = [headers.join(",")];
  for (const row of rows) {
    const rec = row as unknown as Record<string, unknown>;
    lines.push(headers.map((key) => csvCell(rec[key])).join(","));
  }
  return lines.join("\n") + "\n";
}

function csvCell(value: unknown): string {
  if (value == null) return "";
  const text = String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function parseAdminFilters(query: URLSearchParams): AdminFilters {
  const filters: AdminFilters = {};
  const lang = query.get("lang");
  if (lang && LANGS.has(lang)) filters.lang = lang;
  const stars = query.get("stars");
  if (stars && isFeedbackStars(Number(stars))) filters.stars = Number(stars) as FeedbackStars;
  const from = query.get("from");
  if (from && Number.isFinite(Number(from))) filters.from = Number(from);
  const to = query.get("to");
  if (to && Number.isFinite(Number(to))) filters.to = Number(to);
  const hasReview = query.get("hasReview");
  if (hasReview === "1" || hasReview === "true") filters.hasReview = true;
  if (hasReview === "0" || hasReview === "false") filters.hasReview = false;
  const hidden = query.get("hidden");
  if (hidden === "only" || hidden === "all" || hidden === "exclude") filters.hidden = hidden;
  return filters;
}

function parseSummary(value: unknown): FeedbackCareerSummary | null | "invalid" {
  if (value == null) return null;
  if (typeof value !== "object" || Array.isArray(value)) return "invalid";
  const rec = value as Record<string, unknown>;
  const allowed = new Set(["seasons", "titles", "peak", "difficulty", "engineVersion", "simulated", "role"]);
  for (const key of Object.keys(rec)) if (!allowed.has(key)) return "invalid";
  const out: FeedbackCareerSummary = {
    seasons: numOrZero(rec.seasons),
    titles: numOrZero(rec.titles),
    peak: numOrZero(rec.peak),
  };
  if (typeof rec.difficulty === "string" && rec.difficulty.length <= 32) out.difficulty = rec.difficulty;
  if (typeof rec.engineVersion === "string" && rec.engineVersion.length <= 40) out.engineVersion = rec.engineVersion;
  if (rec.simulated === true) out.simulated = true;
  if (typeof rec.role === "string" && rec.role.length <= 8) out.role = rec.role;
  return out;
}

function numOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function isSafeDeviceId(value: string): boolean {
  return value.length >= 4 && value.length <= 80 && /^[A-Za-z0-9:_-]+$/.test(value);
}

let rowSeq = 0;
function newRowId(now: number): string {
  rowSeq += 1;
  return "f" + now.toString(16) + "x" + rowSeq.toString(16);
}

function starEditGate(previous: StoredFeedback | null, now: number): { ok: true } | { ok: false; nextAt: number } {
  if (!previous || previous.starsEditedAt == null) return { ok: true };
  const nextAt = previous.starsEditedAt + STAR_EDIT_MS;
  return now >= nextAt ? { ok: true } : { ok: false, nextAt };
}
