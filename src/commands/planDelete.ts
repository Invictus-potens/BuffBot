import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { deletePlanByOwner, ensureUserPlanExists } from "../services/planService.js";
import { ensureUser } from "../services/userService.js";

export const planDeleteCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("plan-delete")
    .setDescription("Delete one of your workout plans")
    .addIntegerOption((option) =>
      option
        .setName("plan_id")
        .setDescription("Plan ID to delete")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const planId = interaction.options.getInteger("plan_id", true);

    await ensureUser(interaction.user.id, interaction.user.username);
    const plan = await ensureUserPlanExists(interaction.user.id, planId);

    if (!plan) {
      await interaction.reply({
        content: "Plan not found for your user.",
        ephemeral: true
      });
      return;
    }

    await deletePlanByOwner(interaction.user.id, planId);

    await interaction.reply({
      content: `Plan deleted: #${plan.id} ${plan.planName}`,
      ephemeral: true
    });
  }
};
