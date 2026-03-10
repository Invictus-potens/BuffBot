import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { deleteWorkoutSession } from "../services/workoutService.js";

export const workoutDeleteCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("workout-delete")
    .setDescription("Delete one of your workout sessions")
    .addIntegerOption((option) =>
      option
        .setName("session_id")
        .setDescription("Workout session ID")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const sessionId = interaction.options.getInteger("session_id", true);

    await ensureUser(interaction.user.id, interaction.user.username);
    const result = await deleteWorkoutSession(interaction.user.id, sessionId);

    if (!result.ok) {
      await interaction.reply({
        content: "Workout session not found for your user.",
        ephemeral: true
      });
      return;
    }

    await interaction.reply({
      content: [
        `Workout deleted: #${result.sessionId}`,
        `- Linked plan: ${result.planName ?? "none"}`,
        `- Exercise logs removed: ${result.logsDeleted}`
      ].join("\n"),
      ephemeral: true
    });
  }
};
