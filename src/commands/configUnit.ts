import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser, setPreferredUnit } from "../services/userService.js";

export const configUnitCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("config-unit")
    .setDescription("Set your preferred load unit")
    .addStringOption((option) =>
      option
        .setName("unit")
        .setDescription("Preferred unit")
        .addChoices(
          { name: "Kilograms (kg)", value: "kg" },
          { name: "Pounds (lb)", value: "lb" }
        )
        .setRequired(true)
    ),

  async execute(interaction) {
    const unit = interaction.options.getString("unit", true) as "kg" | "lb";

    await ensureUser(interaction.user.id, interaction.user.username);
    await setPreferredUnit(interaction.user.id, unit);

    await interaction.reply({
      content: `Preferred unit updated to ${unit}.`,
      ephemeral: true
    });
  }
};
