import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { removePlanExerciseByOrder } from "../services/planService.js";

export const planRemoveExerciseCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("plan-remove-exercise")
    .setDescription("Remove one exercise from a plan by its order number")
    .addIntegerOption((option) =>
      option
        .setName("plan_id")
        .setDescription("Plan ID")
        .setRequired(true)
        .setMinValue(1)
    )
    .addIntegerOption((option) =>
      option
        .setName("order")
        .setDescription("Exercise order in the plan")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const planId = interaction.options.getInteger("plan_id", true);
    const order = interaction.options.getInteger("order", true);

    await ensureUser(interaction.user.id, interaction.user.username);
    const result = await removePlanExerciseByOrder(interaction.user.id, planId, order);

    if (!result.ok && result.reason === "plan_not_found") {
      await interaction.reply({
        content: "Plan not found for your user.",
        ephemeral: true
      });
      return;
    }

    if (!result.ok && result.reason === "item_not_found") {
      await interaction.reply({
        content: "Exercise order not found in this plan.",
        ephemeral: true
      });
      return;
    }

    await interaction.reply({
      content: `Removed from plan #${result.plan.id} (${result.plan.planName}): #${result.removed.previousOrder} ${result.removed.exerciseName}`,
      ephemeral: true
    });
  }
};
