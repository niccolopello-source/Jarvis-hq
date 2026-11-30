-- PIVOT 23 Feedback — schema Neon Postgres (idempotente)
-- Non eseguire in automatico su produzione: va lanciato solo dopo l'ok di Pello
-- a creare il progetto Neon Free e la variabile DATABASE_URL.
-- Soglia pubblica di default: 10 valutazioni (Pello, 30 novembre 2026).
-- I testi delle recensioni non sono pubblici; la media legge solo feedback_stats.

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
);

create index if not exists feedback_updated_at_idx on feedback (updated_at desc);
create index if not exists feedback_hidden_idx on feedback (hidden);

-- Una sola riga, aggiornata insieme a ogni upsert o nascondimento.
-- I GET pubblici leggono solo questa tabella, non i testi.
create table if not exists feedback_stats (
  id boolean primary key default true check (id),
  n int not null default 0,
  star_sum int not null default 0,
  updated_at timestamptz not null default now()
);

insert into feedback_stats (id, n, star_sum, updated_at)
values (true, 0, 0, now())
on conflict (id) do nothing;
