/**
 * Neon Postgres adapter. Loaded only when DATABASE_URL is present, on the
 * server. Not imported by client components.
 */
import type { FeedbackRepository, StoredFeedback, AdminFilters } from "./feedback-server.ts";

type NeonQuery = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Record<string, unknown>[]>;

async function openSql(databaseUrl: string): Promise<NeonQuery> {
  const mod = await import("@neondatabase/serverless");
  return mod.neon(databaseUrl) as unknown as NeonQuery;
}

function mapRow(row: Record<string, unknown>): StoredFeedback {
  return {
    id: String(row.id),
    deviceId: String(row.device_id),
    stars: Number(row.stars) as StoredFeedback["stars"],
    review: String(row.review ?? ""),
    lang: String(row.lang),
    engineVersion: String(row.engine_version ?? ""),
    seasons: row.seasons == null ? null : Number(row.seasons),
    titles: row.titles == null ? null : Number(row.titles),
    peak: row.peak == null ? null : Number(row.peak),
    difficulty: row.difficulty == null ? null : String(row.difficulty),
    role: row.role == null ? null : String(row.role),
    simulated: row.simulated === true,
    hidden: row.hidden === true,
    createdAt: toMs(row.created_at),
    updatedAt: toMs(row.updated_at),
    starsEditedAt: row.stars_edited_at == null ? null : toMs(row.stars_edited_at),
  };
}

function toMs(value: unknown): number {
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string") return Date.parse(value);
  return 0;
}

function at(ms: number): Date {
  return new Date(ms);
}

export async function neonRepository(databaseUrl: string): Promise<FeedbackRepository> {
  const sql = await openSql(databaseUrl);
  await ensureSchema(sql);
  return {
    async getByDeviceId(deviceId) {
      const rows = await sql`select * from feedback where device_id = ${deviceId} limit 1`;
      return rows[0] ? mapRow(rows[0]) : null;
    },
    async upsert(row) {
      await sql`
        insert into feedback (
          id, device_id, stars, review, lang, engine_version,
          seasons, titles, peak, difficulty, role, simulated, hidden,
          created_at, updated_at, stars_edited_at
        ) values (
          ${row.id}, ${row.deviceId}, ${row.stars}, ${row.review}, ${row.lang}, ${row.engineVersion},
          ${row.seasons}, ${row.titles}, ${row.peak}, ${row.difficulty}, ${row.role}, ${row.simulated}, ${row.hidden},
          ${at(row.createdAt)}, ${at(row.updatedAt)}, ${row.starsEditedAt == null ? null : at(row.starsEditedAt)}
        )
        on conflict (device_id) do update set
          stars = excluded.stars,
          review = excluded.review,
          lang = excluded.lang,
          engine_version = excluded.engine_version,
          seasons = excluded.seasons,
          titles = excluded.titles,
          peak = excluded.peak,
          difficulty = excluded.difficulty,
          role = excluded.role,
          simulated = excluded.simulated,
          hidden = excluded.hidden,
          updated_at = excluded.updated_at,
          stars_edited_at = excluded.stars_edited_at
      `;
      await refreshStats(sql);
    },
    async stats() {
      const rows = await sql`select n, star_sum from feedback_stats where id = true limit 1`;
      if (!rows[0]) return { n: 0, starSum: 0 };
      return { n: Number(rows[0].n) || 0, starSum: Number(rows[0].star_sum) || 0 };
    },
    async list(filters: AdminFilters) {
      const rows = await sql`select * from feedback order by updated_at desc`;
      return rows.map(mapRow).filter((row) => match(row, filters));
    },
    async setHidden(id, hidden) {
      const rows = await sql`
        update feedback set hidden = ${hidden}
        where id = ${id}
        returning *
      `;
      if (!rows[0]) return null;
      await refreshStats(sql);
      return mapRow(rows[0]);
    },
  };
}

function match(row: StoredFeedback, filters: AdminFilters): boolean {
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

async function refreshStats(sql: NeonQuery): Promise<void> {
  await sql`
    insert into feedback_stats (id, n, star_sum, updated_at)
    select true, count(*)::int, coalesce(sum(stars), 0)::int, now()
    from feedback
    where hidden = false
    on conflict (id) do update set
      n = excluded.n,
      star_sum = excluded.star_sum,
      updated_at = excluded.updated_at
  `;
}

async function ensureSchema(sql: NeonQuery): Promise<void> {
  await sql`
    create table if not exists feedback (
      id text primary key,
      device_id text not null unique,
      stars smallint not null check (stars between 1 and 5),
      review text not null default '' check (char_length(review) <= 500),
      lang text not null,
      engine_version text,
      seasons int,
      titles int,
      peak numeric,
      difficulty text,
      role text,
      simulated boolean not null default false,
      hidden boolean not null default false,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null,
      stars_edited_at timestamptz
    )
  `;
  await sql`
    create table if not exists feedback_stats (
      id boolean primary key default true check (id),
      n int not null default 0,
      star_sum int not null default 0,
      updated_at timestamptz not null default now()
    )
  `;
  await sql`insert into feedback_stats (id, n, star_sum, updated_at) values (true, 0, 0, now()) on conflict (id) do nothing`;
}
