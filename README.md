# LBA Academia de Xadrez

Site institucional e painel de administração da LBA Academia de Xadrez, com foco em aulas particulares ao domicílio em Luanda.

## Stack
- Next.js 15 / React 19 / TypeScript
- Tailwind CSS 4
- Supabase PostgreSQL, Auth e Storage
- Preparado para deploy na Netlify

## Executar localmente
1. Instalar Node.js 20 ou superior.
2. Executar `npm install`.
3. Copiar `.env.example` para `.env.local` e preencher as chaves do Supabase.
4. Executar `npm run dev`.

Sem variáveis Supabase, a página pública abre em modo de demonstração; os pedidos são encaminhados para WhatsApp, mas não são guardados na base de dados.

## Configurar Supabase
1. Criar um projecto Supabase.
2. Abrir SQL Editor e executar o conteúdo de `supabase/schema.sql`.
3. Em Project Settings → API, copiar Project URL e publishable key.
4. Configurar no ambiente:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Em Authentication → Users, criar o utilizador administrador.
6. Não activar registo público de utilizadores. Criar administradores apenas pelo painel do Supabase.

## Deploy Netlify
- Importar este repositório no Netlify.
- Build command: `npm run build`
- Publish directory: deixar vazio (Next.js Runtime gerido pelo adaptador Netlify).
- Adicionar as duas variáveis de ambiente Supabase.
- Fazer deploy.

## Rotas
- `/` — site público
- `/admin` — painel privado (Supabase Auth)

## Segurança
A chave publishable/anon pode estar no frontend; nunca colocar service_role ou secret key em variáveis NEXT_PUBLIC. RLS está activado em todas as tabelas. Visitantes só podem inserir pedidos de inscrição; apenas utilizadores autenticados podem consultar e actualizar pedidos.
