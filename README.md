# CHOQUE — Processo Seletivo (Supervisor Teste / Superior)

Sistema interno da corporação **CHOQUE** (MTA · BVB - Brasil Vida Boa).

- **Área pública:** `/` (início) e `/avaliacao` (formulário em 2 etapas).
- **Área administrativa:** `/admin/login` → `/admin` (lista) → `/admin/[id]` (relatório + avaliação).
- **Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Supabase (Postgres + Auth), deploy na Vercel. Tudo no plano gratuito.

## 1. Rodar localmente

Requisito: [Node.js 18+](https://nodejs.org).

```bash
cd choque-avaliacao
npm install
cp .env.example .env.local     # no Windows: copy .env.example .env.local
```

Preencha o `.env.local` (veja o passo 2) e rode:

```bash
npm run dev
```

Acesse http://localhost:3000

## 2. Configurar o Supabase

1. Crie uma conta gratuita em https://supabase.com e clique em **New project**. Guarde a senha do banco.
2. Em **Project Settings → API**, copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. No `.env.local`, preencha as 3 variáveis (`ADMIN_EMAIL` já vem com o e-mail do administrador).

### Criar as tabelas (SQL)

1. No Supabase, abra **SQL Editor → New query**.
2. Cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Isso cria a tabela `relatorios`, os índices e as políticas de segurança (RLS):
   - visitante só consegue **enviar** relatório;
   - só o administrador logado consegue **ler** e **avaliar**;
   - **ninguém consegue excluir** relatórios.

> Se você usar outro e-mail de administrador, troque o e-mail dentro do `schema.sql` (3 ocorrências) **e** o `ADMIN_EMAIL`.

### Criar o usuário administrador

1. **Authentication → Users → Add user → Create new user**.
2. Informe o e-mail do administrador e a senha, e marque **Auto Confirm User**.
3. **Authentication → Sign In / Providers** (ou *Settings*): desative **Allow new users to sign up**, para ninguém mais criar conta.

A senha fica guardada (criptografada) apenas no Supabase. Ela não vai para o código nem para o GitHub.

## 3. Subir para o GitHub

1. Crie um repositório vazio em https://github.com/new (pode ser **privado**).
2. No terminal, dentro da pasta do projeto:

```bash
git init
git add .
git commit -m "CHOQUE - sistema de avaliação"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

O arquivo `.gitignore` já impede que o `.env.local` seja enviado.

## 4. Deploy na Vercel

1. Acesse https://vercel.com, entre com sua conta do GitHub e clique em **Add New → Project**.
2. Importe o repositório. O framework **Next.js** é detectado automaticamente.
3. Em **Environment Variables**, adicione:

| Nome | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave anon public |
| `ADMIN_EMAIL` | e-mail do administrador |

4. Clique em **Deploy**. Ao terminar, a Vercel mostra o endereço do site.

## 5. Como usar

- **Oficiais:** acessam o site, clicam em *Preencher relatório*, respondem as 2 etapas e enviam. Ao final recebem um **ID de envio**.
- **Administrador:** acessa `SEU-SITE/admin/login`, entra com e-mail e senha e vê a lista de relatórios (busca por nome/ID, filtro por status, contagens).
  - **Ver resposta** abre o relatório completo.
  - Na parte de baixo do relatório, informe **nota (0–10)**, **status** (Pendente/Aprovado/Reprovado) e a **justificativa**, e clique em **Salvar avaliação**.
  - Para aprovar ou reprovar, a nota é obrigatória.

## 6. Personalizar as perguntas

Todas as perguntas ficam em `lib/perguntas.ts` (`ETAPA1` e `ETAPA2`). Edite o texto, o tipo (`texto` ou `radio`) e o mínimo de caracteres (`min`). Relatórios já enviados guardam o texto da pergunta da época do envio.

## Segurança (resumo)

- `/admin/*` protegido por middleware: só o e-mail definido em `ADMIN_EMAIL`, autenticado no Supabase, entra.
- Sessão em cookies `httpOnly`.
- Validação no servidor (Zod) do formulário, do login e da avaliação.
- RLS no banco: visitante só insere; leitura/atualização só do administrador; sem DELETE.
- Limite de tentativas (envio de relatório e login). É em memória por instância da Vercel, então é uma proteção básica.
