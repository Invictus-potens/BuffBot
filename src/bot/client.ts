import { Client, Events, GatewayIntentBits } from "discord.js";
import { logger } from "../config/logger.js";
import { commandMap } from "./commands.js";

export function createBotClient(): Client {
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });

  client.once(Events.ClientReady, (readyClient) => {
    logger.info({ tag: readyClient.user.tag }, "BuffBot conectado");
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) {
      return;
    }

    const command = commandMap.get(interaction.commandName);
    if (!command) {
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      logger.error({ err: error, command: interaction.commandName }, "Erro ao executar comando");

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          content: "Ocorreu um erro ao executar o comando.",
          ephemeral: true
        });
      } else {
        await interaction.reply({
          content: "Ocorreu um erro ao executar o comando.",
          ephemeral: true
        });
      }
    }
  });

  return client;
}
