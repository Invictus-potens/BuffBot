import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { reorderPlanExercise } from "../services/planService.js";

export const planReorderExercisesCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("plan-reorder-exercises")
    .setDescription("Move an exercise from one order to another inside a plan")
    .addIntegerOption((option) =>
      option
        .setName("plan_id")
        .setDescription("Plan ID")
        .setRequired(true)
        .setMinValue(1)
    )
    .addIntegerOption((option) =>
      option
        .setName("from")
        .setDescription("Current exercise order")
        .setRequired(true)
        .setMinValue(1)
    )
    .addIntegerOption((option) =>
      option
        .setName("to")
        .setDescription("New exercise order")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const planId = interaction.options.getInteger("plan_id", true);
    const from = interaction.options.getInteger("from", true);
    const to = interaction.options.getInteger("to", true);

    await ensureUser(interaction.user.id, interaction.user.username);
    const result = await reorderPlanExercise(interaction.user.id, planId, from, to);

    if (!result.ok && result.reason === "plan_not_found") {
      await interaction.reply({
        content: "Plan not found for your user.",
        ephemeral: true
      });
      return;
    }

    if (!result.ok && result.reason === "empty_plan") {
      await interaction.reply({
        content: "This plan has no exercises yet.",
        ephemeral: true
      });
      return;
    }

    if (!result.ok && result.reason === "invalid_order") {
      await interaction.reply({
        content: `Invalid order range. This plan currently has ${result.maxOrder} exercise(s).`,
        ephemeral: true
      });
      return;
    }

    await interaction.reply({
      content: `Updated plan #${result.plan.id} (${result.plan.planName}): moved ${result.movedExerciseName} from #${result.fromOrder} to #${result.toOrder}.`,
      ephemeral: true
    });
  }
};
