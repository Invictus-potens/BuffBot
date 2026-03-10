import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { createPlan, listPlans } from "../services/planService.js";

export const planCreateCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("plan-create")
    .setDescription("Create a new workout plan")
    .addStringOption((option) =>
      option
        .setName("name")
        .setDescription("Plan name")
        .setRequired(true)
        .setMaxLength(80)
    ),

  async execute(interaction) {
    const planName = interaction.options.getString("name", true).trim();

    await ensureUser(interaction.user.id, interaction.user.username);
    const plan = await createPlan(interaction.user.id, planName);
    const plans = await listPlans(interaction.user.id);

    const planList = plans
      .map((p: { id: number; planName: string }) => `- #${p.id} ${p.planName}`)
      .join("\n");

    await interaction.reply({
      content: [
        `Plan created successfully: #${plan.id} ${plan.planName}`,
        "",
        "Your current plans:",
        planList
      ].join("\n"),
      ephemeral: true
    });
  }
};
