-- Anonymous product feedback. No names, emails or phone numbers are collected.
create table if not exists feedback (
  id bigint generated always as identity primary key,
  message text not null check (char_length(message) between 3 and 2000),
  would_pay text check (would_pay in ('yes','no','maybe')),
  created_at timestamptz not null default now()
);
create index if not exists feedback_created_at_idx on feedback (created_at);

-- Facts about reported calls, for totals only. No user ID, and only the day received (not the time).
create table if not exists call_stats (
  id bigint generated always as identity primary key,
  shown text not null check (shown ~ '^([0-9]{10})?$'),
  callback text not null check (callback ~ '^([0-9]{10})?$'),
  call_date date not null,
  call_hour smallint not null check (call_hour between 0 and 23),
  voice text not null,
  state text not null,
  received_on date not null default current_date
);
create index if not exists call_stats_received_on_idx on call_stats (received_on);

-- The book sold on /unwanted. The app makes this table itself on first upload.
create table if not exists book_files (sha256 text primary key, data bytea not null, added_at timestamptz not null default now());
