import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";

const HELP_LINES = [
  "BuffBot command guide:",
  "",
  "Setup and profile",
  "- /setup: Create or update your BuffBot profile.",
  "- /config-unit unit:<kg|lb>: Set your preferred load unit.",
  "",
  "Plans",
  "- /plan-create name:<text>: Create a workout plan.",
  "- /plan-list: List your workout plans.",
  "- /plan-view plan_id:<id>: Show plan exercises in order.",
  "- /plan-add-exercise plan_id:<id> exercise:<name> sets:<n> reps:<n> load:<v> [rest_seconds:<n>] [notes:<text>]",
  "- /plan-edit-exercise plan_id:<id> order:<n> [sets:<n>] [reps:<n>] [load:<v>] [rest_seconds:<n>] [notes:<text>] [clear_notes:<true|false>]",
  "- /plan-remove-exercise plan_id:<id> order:<n>: Remove an exercise by order.",
  "- /plan-reorder-exercises plan_id:<id> from:<n> to:<n>: Move an exercise order.",
  "- /plan-delete plan_id:<id>: Delete one of your plans.",
  "",
  "Workouts",
  "- /workout-start [plan_id:<id>]: Start today's workout session, optionally linked to a plan.",
  "- /workout-log exercise:<name> sets:<n> load:<value>: Add an exercise log to today's session.",
  "- /workout-finish: Finish today's workout and update streak/PBs.",
  "- /workout-delete session_id:<id>: Delete one of your workout sessions.",
  "- /workout-share [session_id:<id>]: Share a workout summary in the channel.",
  "- /workout-history limit:<n>: Show your recent workout sessions.",
  "",
  "Progress and ranking",
  "- /progress-streak: Show your current streak.",
  "- /progress-pbs limit:<n>: Show your personal bests.",
  "- /leaderboard metric:<streak|workouts> [days:<n>] [limit:<n>]: Show a ranking chart."
];

export const helpCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("List and explain BuffBot commands"),

  async execute(interaction) {
    await interaction.reply({
      content: HELP_LINES.join("\n"),
      ephemeral: true
    });
  }
};
