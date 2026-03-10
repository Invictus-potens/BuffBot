import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { getPlanDetails } from "../services/planService.js";

export const planViewCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("plan-view")
    .setDescription("Show all exercises in one of your plans")
    .addIntegerOption((option) =>
      option
        .setName("plan_id")
        .setDescription("Plan ID")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const planId = interaction.options.getInteger("plan_id", true);

    await ensureUser(interaction.user.id, interaction.user.username);
    const plan = await getPlanDetails(interaction.user.id, planId);

    if (!plan) {
      await interaction.reply({
        content: "Plan not found for your user.",
        ephemeral: true
      });
      return;
    }

    if (plan.exercises.length === 0) {
      await interaction.reply({
        content: `Plan #${plan.id} (${plan.planName}) has no exercises yet.`,
        ephemeral: true
      });
      return;
    }

    const lines = plan.exercises.map(
      (item: {
        orderIndex: number;
        exercise: { name: string };
        targetSets: number;
        targetReps: number;
        targetLoad: number;
        restSeconds: number;
        notes: string | null;
      }) =>
        `- #${item.orderIndex} ${item.exercise.name} | ${item.targetSets}x${item.targetReps} @ ${item.targetLoad} | rest ${item.restSeconds}s | notes: ${item.notes ?? "none"}`
    );

    await interaction.reply({
      content: [`Plan #${plan.id} - ${plan.planName}`, ...lines].join("\n"),
      ephemeral: true
    });
  }
};
