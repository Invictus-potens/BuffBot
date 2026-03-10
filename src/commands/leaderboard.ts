import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { getStreakLeaderboard, getWorkoutsLeaderboard } from "../services/workoutService.js";

type LeaderboardRow = {
  username: string;
  value: number;
};

function sanitizeLabel(label: string): string {
  return label.replace(/\|/g, " ").slice(0, 16);
}

function makeBarChart(rows: LeaderboardRow[]): string {
  if (rows.length === 0) {
    return "No data available.";
  }

  const maxValue = Math.max(...rows.map((row) => row.value), 1);
  const maxBarWidth = 20;

  const lines = rows.map((row, index) => {
    const size = Math.max(1, Math.round((row.value / maxValue) * maxBarWidth));
    const bar = "#".repeat(size);
    const rank = String(index + 1).padStart(2, " ");
    const label = sanitizeLabel(row.username).padEnd(16, " ");
    const value = String(row.value).padStart(3, " ");
    return `${rank}. ${label} | ${bar.padEnd(maxBarWidth, " ")} | ${value}`;
  });

  return ["```txt", ...lines, "```"].join("\n");
}

export const leaderboardCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Show leaderboard chart")
    .addStringOption((option) =>
      option
        .setName("metric")
        .setDescription("Leaderboard metric")
        .setRequired(true)
        .addChoices(
          { name: "Streak", value: "streak" },
          { name: "Workouts", value: "workouts" }
        )
    )
    .addIntegerOption((option) =>
      option
        .setName("limit")
        .setDescription("How many users to show")
        .setMinValue(3)
        .setMaxValue(20)
    )
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Only for workouts metric: period in days")
        .setMinValue(1)
        .setMaxValue(365)
    ),

  async execute(interaction) {
    const metric = interaction.options.getString("metric", true) as "streak" | "workouts";
    const limit = interaction.options.getInteger("limit") ?? 10;

    if (metric === "streak") {
      const result = await getStreakLeaderboard(limit);
      const rows = result.map((entry) => ({ username: entry.username, value: entry.currentStreak }));

      await interaction.reply({
        content: ["Leaderboard - Streak", makeBarChart(rows)].join("\n"),
        ephemeral: false
      });
      return;
    }

    const days = interaction.options.getInteger("days") ?? 30;
    const result = await getWorkoutsLeaderboard(limit, days);
    const rows = result.map((entry) => ({ username: entry.username, value: entry.workouts }));

    await interaction.reply({
      content: [`Leaderboard - Workouts (last ${days} days)`, makeBarChart(rows)].join("\n"),
      ephemeral: false
    });
  }
};
