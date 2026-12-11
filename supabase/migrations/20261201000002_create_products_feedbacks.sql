create table public.products_feedbacks (
    id text primary key,
    score integer not null check (score between 1 and 5),
    comment text not null check (char_length(btrim(comment)) between 1 and 2000 and comment ~ '[^[:space:]]'),
    created_at timestamptz not null default now(),
    created_by text not null references public.accounts (id),
    product_id text not null references public.products (id)
);

create index products_feedbacks_product_created_idx
    on public.products_feedbacks (product_id, created_at desc, id desc);

create index products_feedbacks_created_by_idx
    on public.products_feedbacks (created_by);

alter table public.products_feedbacks enable row level security;

revoke all on table public.products_feedbacks from public, anon, authenticated, service_role;
grant select, insert on table public.products_feedbacks to service_role;
