import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { startWorkoutSessionForToday } from "../services/workoutService.js";

export const workoutStartCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("workout-start")
    .setDescription("Start a workout session")
    .addIntegerOption((option) =>
      option
        .setName("plan_id")
        .setDescription("Optional plan ID to link this workout")
        .setMinValue(1)
    ),

  async execute(interaction) {
    const planId = interaction.options.getInteger("plan_id") ?? undefined;

    await ensureUser(interaction.user.id, interaction.user.username);
    const result = await startWorkoutSessionForToday(interaction.user.id, planId);

    if (!result.created && result.reason === "invalid_plan") {
      await interaction.reply({
        content: "Plan not found for your user.",
        ephemeral: true
      });
      return;
    }

    if (!result.created) {
      const planLabel = result.session.plan?.planName ? ` linked to plan: ${result.session.plan.planName}.` : ".";
      await interaction.reply({
        content: `You already started a workout today (session #${result.session.id})${planLabel}`,
        ephemeral: true
      });
      return;
    }

    const linkedPlanLabel = result.session.plan?.planName
      ? ` Linked plan: ${result.session.plan.planName}.`
      : "";

    await interaction.reply({
      content: `Workout session started: #${result.session.id}.${linkedPlanLabel} Use the next commands to log exercises.`,
      ephemeral: true
    });
  }
};
