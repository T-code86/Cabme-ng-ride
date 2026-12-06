-- Run this once in the Supabase SQL editor for your project.
-- The public website must never receive the service-role key. Only the serverless API uses it.
create table if not exists public.ride_requests (
  id bigint generated always as identity primary key,
  pickup text not null check (char_length(pickup) between 1 and 160),
  dropoff text not null check (char_length(dropoff) between 1 and 160),
  phone text not null check (char_length(phone) between 10 and 15),
  ride_type text not null check (ride_type in ('standard', 'comfort')),
  pickup_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Browser clients have no policies; the API inserts using the server-only service role.
alter table public.ride_requests enable row level security;
revoke all on table public.ride_requests from anon, authenticated;
