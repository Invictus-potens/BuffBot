import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { finishWorkoutForToday } from "../services/workoutService.js";

export const workoutFinishCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("workout-finish")
    .setDescription("Finish today's workout and update progress"),

  async execute(interaction) {
    await ensureUser(interaction.user.id, interaction.user.username);
    const result = await finishWorkoutForToday(interaction.user.id);

    if (!result.ok && result.reason === "no_session") {
      await interaction.reply({
        content: "No workout session found for today. Use /workout-start first.",
        ephemeral: true
      });
      return;
    }

    if (!result.ok && result.reason === "no_logs") {
      await interaction.reply({
        content: `Session #${result.sessionId} has no logs yet. Use /workout-log before finishing.`,
        ephemeral: true
      });
      return;
    }

    await interaction.reply({
      content: [
        `Workout finished (session #${result.sessionId}).`,
        `- Linked plan: ${result.planName ?? "none"}`,
        `- Logged exercises: ${result.logsCount}`,
        `- Personal best updates: ${result.pbUpdated}`,
        `- Current streak: ${result.currentStreak}`
      ].join("\n"),
      ephemeral: true
    });
  }
};
