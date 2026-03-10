import { prisma } from "../db/prisma.js";

export async function createPlan(discordId: string, planName: string) {
  return prisma.workoutPlan.create({
    data: {
      discordId,
      planName
    }
  });
}

export async function listPlans(discordId: string) {
  return prisma.workoutPlan.findMany({
    where: { discordId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      planName: true,
      createdAt: true
    }
  });
}

export async function ensureUserPlanExists(discordId: string, planId: number) {
  return prisma.workoutPlan.findFirst({
    where: {
      id: planId,
      discordId
    },
    select: {
      id: true,
      planName: true
    }
  });
}

export async function deletePlanByOwner(discordId: string, planId: number) {
  return prisma.workoutPlan.deleteMany({
    where: {
      id: planId,
      discordId
    }
  });
}

export async function addExerciseToPlan(
  discordId: string,
  planId: number,
  input: {
    exerciseName: string;
    targetSets: number;
    targetReps: number;
    targetLoad: number;
    restSeconds?: number;
    notes?: string;
  }
) {
  const plan = await prisma.workoutPlan.findFirst({
    where: {
      id: planId,
      discordId
    },
    select: {
      id: true,
      planName: true
    }
  });

  if (!plan) {
    return {
      ok: false,
      reason: "plan_not_found"
    } as const;
  }

  const normalizedName = input.exerciseName.trim().replace(/\s+/g, " ");
  const exercise = await prisma.exercise.upsert({
    where: { name: normalizedName },
    update: {},
    create: {
      name: normalizedName,
      muscleGroup: "unknown"
    }
  });

  const lastItem = await prisma.planExercise.findFirst({
    where: { planId },
    orderBy: { orderIndex: "desc" },
    select: { orderIndex: true }
  });

  const created = await prisma.planExercise.create({
    data: {
      planId,
      exerciseId: exercise.id,
      orderIndex: (lastItem?.orderIndex ?? 0) + 1,
      targetSets: input.targetSets,
      targetReps: input.targetReps,
      targetLoad: input.targetLoad,
      restSeconds: input.restSeconds ?? 90,
      notes: input.notes?.trim() || null
    },
    include: {
      exercise: {
        select: {
          name: true
        }
      }
    }
  });

  return {
    ok: true,
    plan,
    item: created
  } as const;
}

export async function getPlanDetails(discordId: string, planId: number) {
  return prisma.workoutPlan.findFirst({
    where: {
      id: planId,
      discordId
    },
    select: {
      id: true,
      planName: true,
      exercises: {
        orderBy: {
          orderIndex: "asc"
        },
        select: {
          id: true,
          orderIndex: true,
          targetSets: true,
          targetReps: true,
          targetLoad: true,
          restSeconds: true,
          notes: true,
          exercise: {
            select: {
              name: true
            }
          }
        }
      }
    }
  });
}

export async function removePlanExerciseByOrder(discordId: string, planId: number, orderIndex: number) {
  const plan = await prisma.workoutPlan.findFirst({
    where: {
      id: planId,
      discordId
    },
    select: {
      id: true,
      planName: true
    }
  });

  if (!plan) {
    return {
      ok: false,
      reason: "plan_not_found"
    } as const;
  }

  const targetItem = await prisma.planExercise.findFirst({
    where: {
      planId,
      orderIndex
    },
    include: {
      exercise: {
        select: {
          name: true
        }
      }
    }
  });

  if (!targetItem) {
    return {
      ok: false,
      reason: "item_not_found"
    } as const;
  }

  await prisma.$transaction(async (tx) => {
    await tx.planExercise.delete({
      where: { id: targetItem.id }
    });

    const remaining = await tx.planExercise.findMany({
      where: { planId },
      orderBy: { orderIndex: "asc" },
      select: { id: true, orderIndex: true }
    });

    for (let i = 0; i < remaining.length; i += 1) {
      const expectedOrder = i + 1;
      if (remaining[i].orderIndex !== expectedOrder) {
        await tx.planExercise.update({
          where: { id: remaining[i].id },
          data: { orderIndex: expectedOrder }
        });
      }
    }
  });

  return {
    ok: true,
    plan,
    removed: {
      previousOrder: orderIndex,
      exerciseName: targetItem.exercise.name
    }
  } as const;
}

export async function reorderPlanExercise(
  discordId: string,
  planId: number,
  fromOrder: number,
  toOrder: number
) {
  const plan = await prisma.workoutPlan.findFirst({
    where: {
      id: planId,
      discordId
    },
    select: {
      id: true,
      planName: true
    }
  });

  if (!plan) {
    return {
      ok: false,
      reason: "plan_not_found"
    } as const;
  }

  const items = await prisma.planExercise.findMany({
    where: { planId },
    orderBy: { orderIndex: "asc" },
    include: {
      exercise: {
        select: {
          name: true
        }
      }
    }
  });

  if (items.length === 0) {
    return {
      ok: false,
      reason: "empty_plan"
    } as const;
  }

  if (
    fromOrder < 1 ||
    fromOrder > items.length ||
    toOrder < 1 ||
    toOrder > items.length
  ) {
    return {
      ok: false,
      reason: "invalid_order",
      maxOrder: items.length
    } as const;
  }

  if (fromOrder === toOrder) {
    return {
      ok: true,
      plan,
      movedExerciseName: items[fromOrder - 1].exercise.name,
      fromOrder,
      toOrder
    } as const;
  }

  const reordered = [...items];
  const [moved] = reordered.splice(fromOrder - 1, 1);
  reordered.splice(toOrder - 1, 0, moved);

  await prisma.$transaction(
    reordered.map((item, index) =>
      prisma.planExercise.update({
        where: { id: item.id },
        data: { orderIndex: index + 1 }
      })
    )
  );

  return {
    ok: true,
    plan,
    movedExerciseName: moved.exercise.name,
    fromOrder,
    toOrder
  } as const;
}

export async function editPlanExerciseByOrder(
  discordId: string,
  planId: number,
  orderIndex: number,
  input: {
    targetSets?: number;
    targetReps?: number;
    targetLoad?: number;
    restSeconds?: number;
    notes?: string | null;
  }
) {
  const plan = await prisma.workoutPlan.findFirst({
    where: {
      id: planId,
      discordId
    },
    select: {
      id: true,
      planName: true
    }
  });

  if (!plan) {
    return {
      ok: false,
      reason: "plan_not_found"
    } as const;
  }

  const targetItem = await prisma.planExercise.findFirst({
    where: {
      planId,
      orderIndex
    },
    include: {
      exercise: {
        select: {
          name: true
        }
      }
    }
  });

  if (!targetItem) {
    return {
      ok: false,
      reason: "item_not_found"
    } as const;
  }

  const updated = await prisma.planExercise.update({
    where: { id: targetItem.id },
    data: {
      targetSets: input.targetSets,
      targetReps: input.targetReps,
      targetLoad: input.targetLoad,
      restSeconds: input.restSeconds,
      notes: input.notes
    },
    include: {
      exercise: {
        select: {
          name: true
        }
      }
    }
  });

  return {
    ok: true,
    plan,
    item: updated
  } as const;
}
