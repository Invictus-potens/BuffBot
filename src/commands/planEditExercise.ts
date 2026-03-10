import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { editPlanExerciseByOrder } from "../services/planService.js";

export const planEditExerciseCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("plan-edit-exercise")
    .setDescription("Edit exercise targets inside a plan by order")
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
    )
    .addIntegerOption((option) =>
      option
        .setName("sets")
        .setDescription("Target sets")
        .setMinValue(1)
        .setMaxValue(20)
    )
    .addIntegerOption((option) =>
      option
        .setName("reps")
        .setDescription("Target reps")
        .setMinValue(1)
        .setMaxValue(100)
    )
    .addNumberOption((option) =>
      option
        .setName("load")
        .setDescription("Target load")
        .setMinValue(0)
    )
    .addIntegerOption((option) =>
      option
        .setName("rest_seconds")
        .setDescription("Rest time in seconds")
        .setMinValue(10)
        .setMaxValue(900)
    )
    .addStringOption((option) =>
      option
        .setName("notes")
        .setDescription("Set notes text")
        .setMaxLength(200)
    )
    .addBooleanOption((option) =>
      option
        .setName("clear_notes")
        .setDescription("Clear notes for this exercise")
    ),

  async execute(interaction) {
    const planId = interaction.options.getInteger("plan_id", true);
    const order = interaction.options.getInteger("order", true);

    const sets = interaction.options.getInteger("sets") ?? undefined;
    const reps = interaction.options.getInteger("reps") ?? undefined;
    const load = interaction.options.getNumber("load") ?? undefined;
    const restSeconds = interaction.options.getInteger("rest_seconds") ?? undefined;
    const notes = interaction.options.getString("notes");
    const clearNotes = interaction.options.getBoolean("clear_notes") ?? false;

    const hasUpdate =
      sets !== undefined ||
      reps !== undefined ||
      load !== undefined ||
      restSeconds !== undefined ||
      notes !== null ||
      clearNotes;

    if (!hasUpdate) {
      await interaction.reply({
        content: "Provide at least one field to update (sets, reps, load, rest_seconds, notes, clear_notes).",
        ephemeral: true
      });
      return;
    }

    if (notes !== null && clearNotes) {
      await interaction.reply({
        content: "Use either notes or clear_notes, not both at the same time.",
        ephemeral: true
      });
      return;
    }

    await ensureUser(interaction.user.id, interaction.user.username);

    const result = await editPlanExerciseByOrder(interaction.user.id, planId, order, {
      targetSets: sets,
      targetReps: reps,
      targetLoad: load,
      restSeconds,
      notes: clearNotes ? null : notes ?? undefined
    });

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
      content: [
        `Updated plan #${result.plan.id} (${result.plan.planName}):`,
        `- #${result.item.orderIndex} ${result.item.exercise.name}`,
        `- target: ${result.item.targetSets}x${result.item.targetReps} @ ${result.item.targetLoad}`,
        `- rest: ${result.item.restSeconds}s`,
        `- notes: ${result.item.notes ?? "none"}`
      ].join("\n"),
      ephemeral: true
    });
  }
};
