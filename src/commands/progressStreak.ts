import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { getUserStreak } from "../services/workoutService.js";

export const progressStreakCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("progress-streak")
    .setDescription("Show your current workout streak"),

  async execute(interaction) {
    await ensureUser(interaction.user.id, interaction.user.username);
    const streak = await getUserStreak(interaction.user.id);

    if (!streak) {
      await interaction.reply({
        content: "Could not find your profile. Run /setup and try again.",
        ephemeral: true
      });
      return;
    }

    const lastWorkout = streak.lastWorkoutDate
      ? streak.lastWorkoutDate.toISOString().slice(0, 10)
      : "no workouts yet";

    await interaction.reply({
      content: [
        "Your streak summary:",
        `- Current streak: ${streak.currentStreak}`,
        `- Last workout date: ${lastWorkout}`
      ].join("\n"),
      ephemeral: true
    });
  }
};
