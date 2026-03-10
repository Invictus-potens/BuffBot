# Plano de Desenvolvimento - BuffBot

## 1. Objetivo
Criar um bot de Discord em Node.js para registrar treinos de academia, permitir que cada usuario monte seu proprio treino e acompanhar evolucao (streak, historico e personal bests), usando PostgreSQL ja existente e deploy em servidor proprio.

## 2. Escopo Inicial (MVP)
- Cadastro automatico de usuario pelo Discord ID na primeira interacao.
- Criacao e gestao de planos de treino por usuario.
- Registro de sessoes de treino e exercicios executados.
- Registro e consulta de personal bests por exercicio.
- Comandos de consulta rapida (ultimo treino, streak, resumo semanal).
- Configuracoes basicas por usuario (unidade de carga e notificacoes).

## 3. Arquitetura Proposta
### 3.1 Stack
- Runtime: Node.js 22 LTS
- Linguagem: TypeScript
- Bot: discord.js (slash commands)
- Banco: PostgreSQL (existente)
- Query builder/ORM: Prisma ou Drizzle (recomendado Prisma para velocidade no MVP)
- Validacao: Zod
- Log: Pino
- Agendamentos: node-cron (ou jobs no servidor)
- Process manager no servidor: PM2

### 3.2 Estrutura de projeto sugerida
- src/bot: client Discord, registro de comandos, handlers.
- src/commands: comandos slash separados por dominio (workout, plan, profile, admin).
- src/services: regras de negocio (streak, PB, resumo).
- src/repositories: acesso ao banco.
- src/domain: entidades e tipos.
- src/jobs: tarefas agendadas (notificacoes, resumos).
- src/config: env, logger, conexao DB.
- src/utils: helpers.

## 4. Modelagem e Banco de Dados
Seu diagrama Mermaid ja cobre as entidades centrais:
- USERS
- USER_SETTINGS
- EXERCISES
- WORKOUT_PLANS
- PLAN_EXERCISES
- WORKOUT_SESSIONS
- EXERCISE_LOGS
- PERSONAL_BESTS

### 4.1 Ajustes recomendados no schema
- Incluir created_at e updated_at em todas as tabelas.
- Garantir UNIQUE para:
  - USERS.discord_id
  - EXERCISES.name (ou name + muscle_group)
  - PERSONAL_BESTS (discord_id + exercise_id), se for 1 PB por exercicio.
- Indexes importantes:
  - WORKOUT_SESSIONS (discord_id, session_date desc)
  - EXERCISE_LOGS (session_id)
  - PLAN_EXERCISES (plan_id)
  - PERSONAL_BESTS (discord_id, exercise_id)
- Definir regras de delete:
  - Exemplo: ao apagar plano, apagar PLAN_EXERCISES em cascata.

### 4.2 Estrategia de migracoes
Mesmo com banco existente:
- Criar pasta de migracoes versionadas.
- Aplicar apenas alteracoes incrementais.
- Manter script de seed para EXERCISES base.

## 5. Fluxos Funcionais
### 5.1 Fluxo: primeiro uso
1. Usuario roda comando inicial.
2. Bot verifica USERS por discord_id.
3. Se nao existir, cria USERS e USER_SETTINGS default.
4. Retorna onboarding curto.

### 5.2 Fluxo: montar treino
1. /plano criar nome
2. /plano adicionar-exercicio plano exercicio sets reps carga
3. /plano listar
4. /plano remover-exercicio

### 5.3 Fluxo: logar treino
1. /treino iniciar (opcional com plano)
2. /treino log exercicio sets carga
3. /treino finalizar
4. Atualizar streak e recalcular PB automaticamente.

### 5.4 Fluxo: acompanhar progresso
- /progresso personal-bests
- /progresso historico
- /progresso streak
- /progresso resumo-semanal

## 6. Contrato de Comandos Discord (MVP)
### 6.1 Comandos de usuario
- /setup
- /plano criar
- /plano listar
- /plano adicionar-exercicio
- /plano remover-exercicio
- /plano apagar
- /treino iniciar
- /treino log
- /treino finalizar
- /progresso streak
- /progresso personal-bests
- /config unidade
- /config notificacoes

### 6.2 Comandos admin (opcional no MVP)
- /admin sync-comandos
- /admin seed-exercicios
- /admin status

## 7. Regras de Negocio Criticas
- Um usuario so pode editar os proprios planos.
- Sessao aberta unica por usuario (evitar duplicidade de treino em paralelo).
- Streak incrementa por dia de treino (nao por quantidade de sessoes no mesmo dia).
- PB atualiza apenas quando carga atual > max_load anterior.
- Validar unidade de carga (kg/lb) no log e exibicao.

## 8. Seguranca e Confiabilidade
- Validacao de entrada em todos os comandos.
- Controle de permissoes para comandos admin.
- Rate limiting basico por usuario para evitar spam.
- Logs estruturados com correlation id (discord user + interaction id).
- Tratamento global de erros para respostas amigaveis no Discord.

## 9. Deploy no Servidor
### 9.1 Itens de infraestrutura
- Node.js LTS instalado.
- PM2 para manter processo vivo.
- Variaveis de ambiente protegidas.
- Banco PostgreSQL acessivel com usuario de menor privilegio.
- Rotina de backup do banco.

### 9.2 Variaveis de ambiente
- DISCORD_TOKEN
- DISCORD_CLIENT_ID
- DISCORD_GUILD_ID (apenas para comandos em guild especifica no inicio)
- DATABASE_URL
- LOG_LEVEL
- TZ

### 9.3 Pipeline simples de deploy
1. Pull da branch principal no servidor.
2. npm ci
3. npm run build
4. npm run migrate
5. pm2 restart buffbot

## 10. Plano por Fases
### Fase 0 - Fundacao (1-2 dias)
- Inicializar projeto Node.js + TypeScript.
- Configurar lint, format e estrutura de pastas.
- Configurar conexao PostgreSQL e migracoes.
- Subir bot com comando /setup.

### Fase 1 - Planos de treino (2-4 dias)
- Implementar CRUD de WORKOUT_PLANS e PLAN_EXERCISES.
- Comandos /plano criar, listar, adicionar-exercicio, remover-exercicio, apagar.
- Cobrir validacoes de ownership.

### Fase 2 - Log de treino (2-4 dias)
- Implementar WORKOUT_SESSIONS e EXERCISE_LOGS.
- Comandos /treino iniciar, log, finalizar.
- Regras de sessao aberta unica.

### Fase 3 - Progresso e PB (2-3 dias)
- Implementar calculo de streak.
- Implementar PERSONAL_BESTS automatico no fechamento da sessao.
- Comandos /progresso streak e /progresso personal-bests.

### Fase 4 - Qualidade e operacao (2-3 dias)
- Logs estruturados, tratamento de erros, testes principais.
- PM2 + script de deploy.
- Monitoramento minimo (healthcheck + alerta de falha).

## 11. Testes Recomendados
- Unitarios:
  - calculo de streak
  - atualizacao de PB
  - validacoes de ownership
- Integracao:
  - fluxo completo de criar plano e logar treino
  - persistencia correta no PostgreSQL
- E2E basico:
  - slash command -> resposta -> banco atualizado

## 12. Riscos e Mitigacoes
- Risco: schema existente divergente do Mermaid.
  - Mitigacao: rodar auditoria de schema antes de codar features.
- Risco: comandos mudarem durante desenvolvimento.
  - Mitigacao: versionar contrato de comandos e manter changelog.
- Risco: indisponibilidade do servidor.
  - Mitigacao: PM2 + restart policy + backup + logs centralizados.

## 13. Checklist de Inicio Imediato
- Confirmar stack final: discord.js + Prisma.
- Auditar schema atual do PostgreSQL.
- Criar migracao inicial de alinhamento.
- Implementar /setup e registro de usuario.
- Implementar primeiro comando funcional: /plano criar.

## 14. Proximos incrementos (pos-MVP)
- Templates de treino prontos por objetivo.
- Graficos de evolucao de carga por exercicio.
- Ranking interno por consistencia (streak).
- Notificacoes proativas de treino.
- Exportacao de historico (CSV).
