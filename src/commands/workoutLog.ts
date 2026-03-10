import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { logExerciseForToday } from "../services/workoutService.js";

export const workoutLogCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("workout-log")
    .setDescription("Log an exercise into today's workout session")
    .addStringOption((option) =>
      option
        .setName("exercise")
        .setDescription("Exercise name")
        .setRequired(true)
        .setMaxLength(80)
    )
    .addIntegerOption((option) =>
      option
        .setName("sets")
        .setDescription("Number of sets")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(20)
    )
    .addNumberOption((option) =>
      option
        .setName("load")
        .setDescription("Load value (kg/lb according to your preference)")
        .setRequired(true)
        .setMinValue(0.1)
    ),

  async execute(interaction) {
    const exercise = interaction.options.getString("exercise", true);
    const sets = interaction.options.getInteger("sets", true);
    const load = interaction.options.getNumber("load", true);

    await ensureUser(interaction.user.id, interaction.user.username);
    const result = await logExerciseForToday(interaction.user.id, exercise, sets, load);

    if (!result.ok) {
      await interaction.reply({
        content: "You do not have an active workout session for today. Use /workout-start first.",
        ephemeral: true
      });
      return;
    }

    await interaction.reply({
      content: [
        `Exercise logged in session #${result.session.id}:`,
        `- ${result.exercise.name}`,
        `- Sets: ${result.exerciseLog.actualSets}`,
        `- Load: ${result.exerciseLog.actualLoad}`
      ].join("\n"),
      ephemeral: true
    });
  }
};
