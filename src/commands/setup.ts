import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";

export const setupCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("setup")
    .setDescription("Initialize your BuffBot profile"),

  async execute(interaction) {
    await ensureUser(interaction.user.id, interaction.user.username);

    await interaction.reply({
      content: "Profile created/updated successfully. You can now use /plan-create to build your workout plan.",
      ephemeral: true
    });
  }
};
