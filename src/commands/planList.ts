import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { listPlans } from "../services/planService.js";

export const planListCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("plan-list")
    .setDescription("List your workout plans"),

  async execute(interaction) {
    await ensureUser(interaction.user.id, interaction.user.username);
    const plans = await listPlans(interaction.user.id);

    if (plans.length === 0) {
      await interaction.reply({
        content: "You do not have any plans yet. Use /plan-create to create your first one.",
        ephemeral: true
      });
      return;
    }

    const planLines = plans
      .map((plan: { id: number; planName: string }) => `- #${plan.id} ${plan.planName}`)
      .join("\n");

    await interaction.reply({
      content: ["Your workout plans:", planLines].join("\n"),
      ephemeral: true
    });
  }
};
