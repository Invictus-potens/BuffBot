# BuffBot

Bot de Discord para log de treinos, planos por usuario e acompanhamento de progresso.

## Stack
- Node.js + TypeScript
- discord.js (slash commands)
- PostgreSQL
- Prisma

## Requisitos
- Node.js 22+
- PostgreSQL acessivel pelo servidor do bot
- Aplicacao criada no Discord Developer Portal

## Configuracao
1. Instale as dependencias:
	 npm install
2. Copie o arquivo de exemplo para variaveis locais:
	 copy .env.example .env
3. Preencha as variaveis em .env:
	 - DISCORD_TOKEN
	 - DISCORD_CLIENT_ID
	 - DISCORD_GUILD_ID
	 - DATABASE_URL
4. Gere o Prisma Client:
	 npm run prisma:generate

## Desenvolvimento
- Rodar em modo watch:
	npm run dev
- Build de producao:
	npm run build
- Executar build:
	npm run start

## Banco de dados
- Schema Prisma: prisma/schema.prisma
- Para sincronizar schema com banco existente (cuidado em producao):
	npm run prisma:push
- Para migracoes versionadas em ambiente controlado:
	npx prisma migrate dev --name init

## Comandos implementados (MVP inicial)
- /setup
- /plan-create
- /plan-list
- /plan-view
- /plan-add-exercise
- /plan-edit-exercise
- /plan-remove-exercise
- /plan-reorder-exercises
- /plan-delete
- /workout-start
- /workout-log
- /workout-finish
- /workout-delete
- /workout-share
- /workout-history
- /progress-streak
- /progress-pbs
- /config-unit
- /leaderboard
- /help

### Notas de uso
- /workout-start aceita plan_id opcional para vincular a sessao a um plano.

## Deploy simples com PM2
1. npm ci
2. npm run prisma:generate
3. npm run build
4. pm2 start dist/index.js --name buffbot
5. pm2 save