-- Anonymous product feedback. No names, emails or phone numbers are collected.
create table if not exists feedback (
  id bigint generated always as identity primary key,
  message text not null check (char_length(message) between 3 and 2000),
  would_pay text check (would_pay in ('yes','no','maybe')),
  created_at timestamptz not null default now()
);
create index if not exists feedback_created_at_idx on feedback (created_at);
