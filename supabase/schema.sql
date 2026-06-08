-- ============================================================
-- Studio J — Schema do banco (PostgreSQL / Supabase)
-- Execute no SQL Editor do Supabase.
-- ============================================================

-- Extensão para gerar UUIDs
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Tabelas
-- ------------------------------------------------------------

-- Usuários e papéis. O id deve ser igual ao auth.users.id (auth.uid()).
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  nome text not null,
  role text not null default 'recepcionista' check (role in ('admin', 'recepcionista')),
  comissao numeric(4,2) not null default 0.30,
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text,
  foto_url text,
  observacoes text,
  data_aniversario date,
  proximo_agendamento timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.atendimentos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references public.clientes (id) on delete cascade,
  funcionaria_id uuid references public.users (id),
  servico text not null,
  data date not null default current_date,
  valor numeric(10,2) not null default 0,
  observacoes text,
  status text not null default 'concluido'
    check (status in ('agendado', 'confirmado', 'concluido', 'cancelado')),
  created_at timestamptz not null default now()
);

create table if not exists public.agendamentos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references public.clientes (id) on delete cascade,
  funcionaria_id uuid references public.users (id),
  servico text not null,
  data_hora timestamptz not null,
  valor numeric(10,2) not null default 0,
  status text not null default 'agendado'
    check (status in ('agendado', 'confirmado', 'concluido', 'cancelado')),
  created_by text,
  created_at timestamptz not null default now()
);

create table if not exists public.estoque_uso (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text,
  quantidade numeric(10,2) not null default 0,
  unidade text not null default 'un',
  nivel_minimo numeric(10,2) not null default 0,
  fornecedor text,
  updated_at timestamptz not null default now()
);

create table if not exists public.estoque_loja (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text,
  foto_url text,
  preco_custo numeric(10,2) not null default 0,
  preco_venda numeric(10,2) not null default 0,
  quantidade integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.vendas_loja (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid references public.estoque_loja (id),
  quantidade integer not null default 1,
  valor_total numeric(10,2) not null default 0,
  funcionaria_id uuid references public.users (id),
  created_at timestamptz not null default now()
);

create table if not exists public.transacoes (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('entrada', 'saida')),
  descricao text,
  valor numeric(10,2) not null default 0,
  categoria text,
  referencia_id text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Função auxiliar: o usuário atual é admin?
-- ------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users u
    where u.id = auth.uid() and u.role = 'admin'
  );
$$;

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------
alter table public.users        enable row level security;
alter table public.clientes     enable row level security;
alter table public.atendimentos enable row level security;
alter table public.agendamentos enable row level security;
alter table public.estoque_uso  enable row level security;
alter table public.estoque_loja enable row level security;
alter table public.vendas_loja  enable row level security;
alter table public.transacoes   enable row level security;

-- USERS: todos autenticados leem; somente admin escreve.
create policy "users_select" on public.users
  for select to authenticated using (true);
create policy "users_admin_write" on public.users
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Tabelas operacionais: qualquer usuário autenticado (admin ou recepcionista)
-- pode ler e escrever (cadastro de clientes, agenda, estoque, vendas).
do $$
declare t text;
begin
  foreach t in array array[
    'clientes','atendimentos','agendamentos',
    'estoque_uso','estoque_loja','vendas_loja'
  ]
  loop
    execute format(
      'create policy "%1$s_rw" on public.%1$s for all to authenticated using (true) with check (true);',
      t
    );
  end loop;
end $$;

-- TRANSACOES (financeiro): somente admin.
create policy "transacoes_admin" on public.transacoes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------
-- Realtime: publica as tabelas para sincronização ao vivo
-- ------------------------------------------------------------
alter publication supabase_realtime add table
  public.clientes, public.atendimentos, public.agendamentos,
  public.estoque_uso, public.estoque_loja, public.vendas_loja,
  public.transacoes;

-- ------------------------------------------------------------
-- Trigger: ao criar um usuário no Auth, cria o perfil em public.users
-- (o primeiro usuário pode ser promovido a admin manualmente).
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, nome, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)),
    'recepcionista'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
