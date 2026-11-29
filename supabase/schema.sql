-- LBA Academia de Xadrez — esquema inicial
create extension if not exists pgcrypto;

create table if not exists public.site_config (
  id uuid primary key default gen_random_uuid(),
  config_key text unique not null,
  config_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.planos (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  preco_kz integer not null check (preco_kz > 0),
  frequencia text not null,
  duracao text not null,
  descricao text not null default '',
  activo boolean not null default true,
  ordem integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.galeria (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('imagem','video')),
  titulo text not null,
  legenda text not null default '',
  categoria text not null default 'Aulas',
  url text not null,
  storage_path text,
  ordem integer not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.inscricoes (
  id uuid primary key default gen_random_uuid(),
  responsavel text not null,
  telefone text not null,
  bairro text not null,
  idades text not null,
  plano text not null,
  observacoes text not null default '',
  status text not null default 'Novo' check (status in ('Novo','Contactado','Matriculado')),
  created_at timestamptz not null default now()
);

alter table public.site_config enable row level security;
alter table public.planos enable row level security;
alter table public.galeria enable row level security;
alter table public.inscricoes enable row level security;

-- Conteúdo público: leitura aberta, alterações apenas por utilizadores autenticados.
create policy "Public can read site config" on public.site_config for select to anon, authenticated using (true);
create policy "Authenticated manage site config" on public.site_config for all to authenticated using (true) with check (true);
create policy "Public can read active plans" on public.planos for select to anon, authenticated using (activo = true);
create policy "Authenticated manage plans" on public.planos for all to authenticated using (true) with check (true);
create policy "Public can read active gallery" on public.galeria for select to anon, authenticated using (activo = true);
create policy "Authenticated manage gallery" on public.galeria for all to authenticated using (true) with check (true);

-- Visitantes podem criar inscrições, mas nunca ler nem alterar inscrições existentes.
create policy "Public can submit enrollment" on public.inscricoes for insert to anon, authenticated with check (
  length(trim(responsavel)) > 1 and length(trim(telefone)) >= 6
  and length(trim(bairro)) > 1 and length(trim(idades)) > 0
  and plano in ('Individual','Pacote Mangolé','Pacote Família')
);
create policy "Authenticated read enrollments" on public.inscricoes for select to authenticated using (true);
create policy "Authenticated update enrollments" on public.inscricoes for update to authenticated using (true) with check (true);

grant select on public.site_config, public.planos, public.galeria to anon, authenticated;
grant insert on public.inscricoes to anon, authenticated;
grant select, update on public.inscricoes to authenticated;
grant insert, update, delete on public.site_config, public.planos, public.galeria to authenticated;

-- Bucket público para imagens da academia. A escrita é reservada a utilizadores autenticados.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lba-galeria','lba-galeria',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "Public read LBA gallery files" on storage.objects for select to anon, authenticated using (bucket_id = 'lba-galeria');
create policy "Authenticated upload LBA gallery files" on storage.objects for insert to authenticated with check (bucket_id = 'lba-galeria');
create policy "Authenticated update LBA gallery files" on storage.objects for update to authenticated using (bucket_id = 'lba-galeria') with check (bucket_id = 'lba-galeria');
create policy "Authenticated delete LBA gallery files" on storage.objects for delete to authenticated using (bucket_id = 'lba-galeria');

insert into public.planos (nome,preco_kz,frequencia,duracao,descricao,ordem) values
('Individual',45000,'2 vezes por semana','1 hora','Acompanhamento individual para desenvolver fundamentos, estratégia e confiança.',1),
('Pacote Mangolé',75000,'2 vezes por semana','1 hora e 30 minutos','Treino individual com aprofundamento táctico e análise de partidas.',2),
('Pacote Família',100000,'2 vezes por semana','2 horas','Até três crianças da mesma casa, com acompanhamento conjunto.',3)
on conflict (nome) do nothing;

insert into public.site_config (config_key,config_value) values
('perfil','{"nome":"Lúcio Bendinha Adão","titulo":"Professor de Xadrez","whatsapp":"+244 941 082 712","localizacao":"Luanda, Angola"}'::jsonb)
on conflict (config_key) do nothing;
