import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser, getPreferredUnit } from "../services/userService.js";
import { getUserPersonalBests } from "../services/workoutService.js";

export const progressPbsCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("progress-pbs")
    .setDescription("Show your personal bests")
    .addIntegerOption((option) =>
      option
        .setName("limit")
        .setDescription("Number of records to show")
        .setMinValue(1)
        .setMaxValue(25)
    ),

  async execute(interaction) {
    const limit = interaction.options.getInteger("limit") ?? 10;

    await ensureUser(interaction.user.id, interaction.user.username);
  const unit = await getPreferredUnit(interaction.user.id);
    const pbs = await getUserPersonalBests(interaction.user.id, limit);

    if (pbs.length === 0) {
      await interaction.reply({
        content: "No personal bests found yet. Finish a workout with logs to generate PBs.",
        ephemeral: true
      });
      return;
    }

    const lines = pbs.map((pb) => `- ${pb.exercise.name}: ${pb.maxLoad} ${unit}`).join("\n");

    await interaction.reply({
      content: ["Your personal bests:", lines].join("\n"),
      ephemeral: true
    });
  }
};
