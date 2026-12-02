-- Skema untuk DATA_DRIVER=supabase. Setiap koleksi = tabel (id, data jsonb, updated_at).
-- Akses hanya lewat service role dari server Next.js; RLS aktif tanpa policy publik.
do $$
declare t text;
begin
  foreach t in array array['profile','education','experiences','projects','achievements','skills','gallery','messages','comments']
  loop
    execute format('create table if not exists public.portfolio_%s (
      id text primary key,
      data jsonb not null,
      updated_at timestamptz not null default now()
    )', t);
    execute format('alter table public.portfolio_%s enable row level security', t);
  end loop;
end $$;

-- Bucket publik untuk upload gambar/CV.
insert into storage.buckets (id, name, public) values ('media', 'media', true)
on conflict (id) do nothing;
