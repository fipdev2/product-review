create table public.accounts (
    id text primary key,
    first_name text not null,
    last_name text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    active boolean not null default true,
    email text not null unique check (email = lower(btrim(email))),
    password text not null,
    salt text not null
);

alter table public.accounts enable row level security;

revoke all on table public.accounts from public, anon, authenticated, service_role;
grant insert on table public.accounts to service_role;
