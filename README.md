# Studio J — Sistema de Gestão para Salão

Sistema web + **PWA** (instalável no celular) para gestão do salão **Studio J**
(Caucaia-CE): clientes, agendamentos, estoque e financeiro. Simples de usar,
mobile-first e com tema rosa da marca.

![Logo Studio J](public/logo-studio-j.png)

## ✨ Funcionalidades

- **Autenticação com papéis**: `admin` (Juliana — acesso total + financeiro) e
  `recepcionista` (agenda, clientes, estoque — sem financeiro).
- **Comanda da cliente**: foto, contato, observações (alergias/preferências),
  aniversário com alerta, próximo agendamento e histórico de atendimentos.
- **Agendamento**: visão semanal por dia e por funcionária, status
  (Agendado · Confirmado · Concluído · Cancelado) e sincronização em tempo real.
- **Estoque de uso**: insumos internos com alerta de nível mínimo e baixa rápida.
- **Estoque de loja**: produtos para venda com foto, preço e baixa automática
  ao registrar a venda.
- **Financeiro (somente admin)**: caixa do dia, receita serviços × produtos,
  comissões por funcionária e exportação **CSV/PDF**.
- **Notificações in-app**: aniversariantes do dia e estoque baixo.
- **PWA**: instalável, com ícones e funcionamento offline básico.

## 🧱 Stack

- **Frontend**: React 19 + Vite + React Router
- **UI**: Tailwind CSS v4 (tema rosa personalizado) · fontes Playfair Display + DM Sans
- **Estado**: Zustand
- **Backend**: Supabase (Auth, PostgreSQL, Realtime) com Row Level Security
- **PWA**: `vite-plugin-pwa`

## 🚀 Como rodar

```bash
npm install
npm run dev
```

Abra o endereço exibido no terminal (geralmente `http://localhost:5173`).

### Modo demonstração (sem backend)

Sem configurar o Supabase, o app roda em **modo demonstração**: os dados ficam
salvos no `localStorage` do navegador, já com exemplos. Use o acesso rápido na
tela de login ou:

- **Admin**: `juliana@studioj.com` · senha `studioj`
- **Recepção**: `recepcao@studioj.com` · senha `studioj`

## 🔌 Conectar ao Supabase (uso real)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode `supabase/schema.sql` (tabelas, RLS, realtime, trigger).
3. Em **Authentication → Users**, crie os usuários (e-mail/senha).
4. Promova a Juliana a admin:
   ```sql
   update public.users set role = 'admin', nome = 'Juliana'
   where email = 'juliana@studioj.com';
   ```
5. (Opcional) Rode `supabase/seed.sql` para dados de exemplo.
6. Copie `.env.example` para `.env` e preencha:
   ```env
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-anon-key
   ```
7. Reinicie o `npm run dev`. O app passa a usar o Supabase automaticamente.

## 📦 Build de produção

```bash
npm run build
npm run preview
```

## 📁 Estrutura

```
public/                 logo, ícones PWA, favicon
src/
  components/           UI, layout, avatar, rota protegida, toasts
  lib/                  supabase, camada de dados (db), hooks, helpers
  pages/                Login, Dashboard, Clientes, Comanda, Agenda,
                        EstoqueUso, EstoqueLoja, Financeiro
  store/                auth e notificações (Zustand)
supabase/               schema.sql (estrutura + RLS) e seed.sql
```

## 🔐 Permissões (RLS)

- `recepcionista`: lê/escreve clientes, agenda, atendimentos e estoque; **não**
  acessa o financeiro (`transacoes`).
- `admin`: acesso total, incluindo financeiro e gestão de usuários.

## 🌱 Escalabilidade

A camada de dados (`src/lib/db.js`) abstrai o acesso, facilitando a expansão
para multi-salão (basta adicionar um `salao_id` às tabelas e às políticas RLS).
