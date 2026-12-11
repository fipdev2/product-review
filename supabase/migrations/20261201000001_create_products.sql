create table public.products (
    id text primary key,
    name text not null,
    description text,
    image_url text not null,
    external_link text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    score boolean not null default false
);

create index products_created_at_id_idx on public.products (created_at desc, id desc);

alter table public.products enable row level security;

revoke all on table public.products from public, anon, authenticated, service_role;
grant select, insert on table public.products to service_role;
