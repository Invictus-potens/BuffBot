import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser, getPreferredUnit } from "../services/userService.js";
import { getWorkoutForShare } from "../services/workoutService.js";

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export const workoutShareCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("workout-share")
    .setDescription("Share your workout summary in the channel")
    .addIntegerOption((option) =>
      option
        .setName("session_id")
        .setDescription("Optional session ID to share")
        .setMinValue(1)
    ),

  async execute(interaction) {
    const sessionId = interaction.options.getInteger("session_id") ?? undefined;

    await ensureUser(interaction.user.id, interaction.user.username);
    const unit = await getPreferredUnit(interaction.user.id);
    const session = await getWorkoutForShare(interaction.user.id, sessionId);

    if (!session) {
      await interaction.reply({
        content: "Workout session not found for your user.",
        ephemeral: true
      });
      return;
    }

    if (session.logs.length === 0) {
      await interaction.reply({
        content: "This workout session has no exercise logs to share yet.",
        ephemeral: true
      });
      return;
    }

    const lines = session.logs.map(
      (log: { exercise: { name: string }; actualSets: number; actualLoad: number }) =>
        `- ${log.exercise.name}: ${log.actualSets} set(s) @ ${log.actualLoad} ${unit}`
    );

    const message = [
      `Workout shared by <@${interaction.user.id}>`,
      `Session: #${session.id} | Date: ${formatDate(session.sessionDate)}`,
      `Plan: ${session.planName ?? "none"}`,
      `Total load: ${session.totalLoad.toFixed(2)} ${unit}`,
      "Exercises:",
      ...lines
    ].join("\n");

    await interaction.reply({
      content: message,
      ephemeral: false
    });
  }
};
