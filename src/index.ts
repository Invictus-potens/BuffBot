import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { prisma } from "./db/prisma.js";
import { createBotClient } from "./bot/client.js";
import { registerSlashCommands } from "./bot/registerCommands.js";

async function bootstrap() {
  await prisma.$connect();
  logger.info("Conexao com PostgreSQL estabelecida");

  await registerSlashCommands();

  const client = createBotClient();
  await client.login(env.DISCORD_TOKEN);
}

bootstrap().catch(async (error) => {
  logger.error({ err: error }, "Falha ao iniciar BuffBot");
  await prisma.$disconnect();
  process.exit(1);
});
