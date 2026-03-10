import { REST, Routes } from "discord.js";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { commands } from "./commands.js";

export async function registerSlashCommands(): Promise<void> {
  const rest = new REST({ version: "10" }).setToken(env.DISCORD_TOKEN);

  await rest.put(Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_GUILD_ID), {
    body: commands.map((command) => command.data.toJSON())
  });

  logger.info({ count: commands.length }, "Slash commands sincronizados");
}
