import { SlashCommandBuilder } from "discord.js";
import type { Command } from "./types.js";
import { ensureUser } from "../services/userService.js";
import { addExerciseToPlan } from "../services/planService.js";

export const planAddExerciseCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("plan-add-exercise")
    .setDescription("Add an exercise to one of your plans")
    .addIntegerOption((option) =>
      option
        .setName("plan_id")
        .setDescription("Plan ID")
        .setRequired(true)
        .setMinValue(1)
    )
    .addStringOption((option) =>
      option
        .setName("exercise")
        .setDescription("Exercise name")
        .setRequired(true)
        .setMaxLength(80)
    )
    .addIntegerOption((option) =>
      option
        .setName("sets")
        .setDescription("Target sets")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(20)
    )
    .addIntegerOption((option) =>
      option
        .setName("reps")
        .setDescription("Target reps")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    )
    .addNumberOption((option) =>
      option
        .setName("load")
        .setDescription("Target load")
        .setRequired(true)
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
        .setDescription("Optional notes")
        .setMaxLength(200)
    ),

  async execute(interaction) {
    const planId = interaction.options.getInteger("plan_id", true);
    const exercise = interaction.options.getString("exercise", true);
    const sets = interaction.options.getInteger("sets", true);
    const reps = interaction.options.getInteger("reps", true);
    const load = interaction.options.getNumber("load", true);
    const restSeconds = interaction.options.getInteger("rest_seconds") ?? undefined;
    const notes = interaction.options.getString("notes") ?? undefined;

    await ensureUser(interaction.user.id, interaction.user.username);
    const result = await addExerciseToPlan(interaction.user.id, planId, {
      exerciseName: exercise,
      targetSets: sets,
      targetReps: reps,
      targetLoad: load,
      restSeconds,
      notes
    });

    if (!result.ok) {
      await interaction.reply({
        content: "Plan not found for your user.",
        ephemeral: true
      });
      return;
    }

    await interaction.reply({
      content: [
        `Exercise added to plan #${result.plan.id} (${result.plan.planName}):`,
        `- #${result.item.orderIndex} ${result.item.exercise.name}`,
        `- target: ${result.item.targetSets}x${result.item.targetReps} @ ${result.item.targetLoad}`,
        `- rest: ${result.item.restSeconds}s`,
        `- notes: ${result.item.notes ?? "none"}`
      ].join("\n"),
      ephemeral: true
    });
  }
};
