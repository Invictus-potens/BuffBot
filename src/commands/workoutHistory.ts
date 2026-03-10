import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser, getPreferredUnit } from "../services/userService.js";
import { getWorkoutHistory } from "../services/workoutService.js";

export const workoutHistoryCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("workout-history")
    .setDescription("Show your recent workout sessions")
    .addIntegerOption((option) =>
      option
        .setName("limit")
        .setDescription("How many sessions to show")
        .setMinValue(1)
        .setMaxValue(20)
    ),

  async execute(interaction) {
    const limit = interaction.options.getInteger("limit") ?? 10;

    await ensureUser(interaction.user.id, interaction.user.username);
    const unit = await getPreferredUnit(interaction.user.id);
    const history = await getWorkoutHistory(interaction.user.id, limit);

    if (history.length === 0) {
      await interaction.reply({
        content: "No workouts found yet.",
        ephemeral: true
      });
      return;
    }

    const lines = history.map(
      (session: { id: number; sessionDate: Date; planName: string | null; exerciseCount: number; totalLoad: number }) => {
      const date = session.sessionDate.toISOString().slice(0, 10);
      const planLabel = session.planName ?? "none";
      return `- #${session.id} | ${date} | plan: ${planLabel} | exercises: ${session.exerciseCount} | total load: ${session.totalLoad.toFixed(2)} ${unit}`;
    }
    );

    await interaction.reply({
      content: ["Your workout history:", ...lines].join("\n"),
      ephemeral: true
    });
  }
};
