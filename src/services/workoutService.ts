import { prisma } from "../db/prisma.js";

function getTodayRange(): { start: Date; end: Date } {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

export async function startWorkoutSessionForToday(discordId: string, planId?: number) {
  const { start, end } = getTodayRange();

  if (planId) {
    const userPlan = await prisma.workoutPlan.findFirst({
      where: {
        id: planId,
        discordId
      },
      select: {
        id: true,
        planName: true
      }
    });

    if (!userPlan) {
      return {
        created: false,
        reason: "invalid_plan"
      } as const;
    }
  }

  const existingSession = await prisma.workoutSession.findFirst({
    where: {
      discordId,
      sessionDate: {
        gte: start,
        lte: end
      }
    },
    orderBy: {
      sessionDate: "desc"
    },
    include: {
      plan: {
        select: {
          id: true,
          planName: true
        }
      }
    }
  });

  if (existingSession) {
    return {
      created: false,
      session: existingSession
    } as const;
  }

  const session = await prisma.workoutSession.create({
    data: {
      discordId,
      planId,
      sessionDate: new Date()
    },
    include: {
      plan: {
        select: {
          id: true,
          planName: true
        }
      }
    }
  });

  return {
    created: true,
    session
  } as const;
}

function normalizeExerciseName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

function dayStart(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function getDayDiffInLocalDays(reference: Date, compareTo: Date): number {
  const refStart = dayStart(reference).getTime();
  const compareStart = dayStart(compareTo).getTime();
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((refStart - compareStart) / msPerDay);
}

async function getLatestSessionForToday(discordId: string) {
  const { start, end } = getTodayRange();
  return prisma.workoutSession.findFirst({
    where: {
      discordId,
      sessionDate: {
        gte: start,
        lte: end
      }
    },
    orderBy: {
      sessionDate: "desc"
    }
  });
}

export async function logExerciseForToday(
  discordId: string,
  exerciseName: string,
  actualSets: number,
  actualLoad: number
) {
  const session = await getLatestSessionForToday(discordId);
  if (!session) {
    return {
      ok: false,
      reason: "no_session"
    } as const;
  }

  const normalizedName = normalizeExerciseName(exerciseName);
  const exercise = await prisma.exercise.upsert({
    where: { name: normalizedName },
    update: {},
    create: {
      name: normalizedName,
      muscleGroup: "unknown"
    }
  });

  const exerciseLog = await prisma.exerciseLog.create({
    data: {
      sessionId: session.id,
      exerciseId: exercise.id,
      actualSets,
      actualLoad
    }
  });

  return {
    ok: true,
    session,
    exercise,
    exerciseLog
  } as const;
}

export async function finishWorkoutForToday(discordId: string) {
  const { start, end } = getTodayRange();
  const session = await prisma.workoutSession.findFirst({
    where: {
      discordId,
      sessionDate: {
        gte: start,
        lte: end
      }
    },
    orderBy: { sessionDate: "desc" },
    include: {
      plan: {
        select: {
          id: true,
          planName: true
        }
      },
      logs: {
        include: {
          exercise: true
        }
      }
    }
  });

  if (!session) {
    return {
      ok: false,
      reason: "no_session"
    } as const;
  }

  if (session.logs.length === 0) {
    return {
      ok: false,
      reason: "no_logs",
      sessionId: session.id
    } as const;
  }

  const now = new Date();
  let pbUpdated = 0;

  for (const log of session.logs) {
    const existingPb = await prisma.personalBest.findUnique({
      where: {
        discordId_exerciseId: {
          discordId,
          exerciseId: log.exerciseId
        }
      }
    });

    if (!existingPb || log.actualLoad > existingPb.maxLoad) {
      await prisma.personalBest.upsert({
        where: {
          discordId_exerciseId: {
            discordId,
            exerciseId: log.exerciseId
          }
        },
        update: {
          maxLoad: log.actualLoad,
          achievedAt: now
        },
        create: {
          discordId,
          exerciseId: log.exerciseId,
          maxLoad: log.actualLoad,
          achievedAt: now
        }
      });
      pbUpdated += 1;
    }
  }

  const user = await prisma.user.findUnique({
    where: { discordId },
    select: {
      currentStreak: true,
      lastWorkoutDate: true
    }
  });

  let nextStreak = 1;
  if (user?.lastWorkoutDate) {
    const dayDiff = getDayDiffInLocalDays(now, user.lastWorkoutDate);
    if (dayDiff === 0) {
      nextStreak = user.currentStreak;
    } else if (dayDiff === 1) {
      nextStreak = user.currentStreak + 1;
    }
  }

  await prisma.user.update({
    where: { discordId },
    data: {
      currentStreak: nextStreak,
      lastWorkoutDate: now
    }
  });

  return {
    ok: true,
    sessionId: session.id,
    planName: session.plan?.planName ?? null,
    logsCount: session.logs.length,
    pbUpdated,
    currentStreak: nextStreak
  } as const;
}

export async function getUserStreak(discordId: string) {
  return prisma.user.findUnique({
    where: { discordId },
    select: {
      currentStreak: true,
      lastWorkoutDate: true
    }
  });
}

export async function getUserPersonalBests(discordId: string, limit = 10) {
  return prisma.personalBest.findMany({
    where: { discordId },
    include: {
      exercise: {
        select: {
          name: true
        }
      }
    },
    orderBy: {
      achievedAt: "desc"
    },
    take: limit
  });
}

export async function getWorkoutHistory(discordId: string, limit = 10) {
  const sessions = await prisma.workoutSession.findMany({
    where: { discordId },
    orderBy: {
      sessionDate: "desc"
    },
    include: {
      plan: {
        select: {
          id: true,
          planName: true
        }
      },
      logs: {
        include: {
          exercise: {
            select: {
              name: true
            }
          }
        }
      }
    },
    take: limit
  });

  return sessions.map((session) => {
    const totalLoad = session.logs.reduce((acc, log) => acc + log.actualLoad * log.actualSets, 0);
    return {
      id: session.id,
      sessionDate: session.sessionDate,
      planName: session.plan?.planName ?? null,
      exerciseCount: session.logs.length,
      totalLoad
    };
  });
}

export async function getStreakLeaderboard(limit = 10) {
  return prisma.user.findMany({
    select: {
      discordId: true,
      username: true,
      currentStreak: true
    },
    orderBy: [{ currentStreak: "desc" }, { username: "asc" }],
    take: limit
  });
}

export async function getWorkoutsLeaderboard(limit = 10, days = 30) {
  const now = new Date();
  const since = new Date(now);
  since.setDate(since.getDate() - Math.max(1, days));

  const grouped = await prisma.workoutSession.groupBy({
    by: ["discordId"],
    where: {
      sessionDate: {
        gte: since
      }
    },
    _count: {
      _all: true
    },
    orderBy: {
      _count: {
        id: "desc"
      }
    },
    take: limit
  });

  if (grouped.length === 0) {
    return [];
  }

  const users = await prisma.user.findMany({
    where: {
      discordId: {
        in: grouped.map((entry) => entry.discordId)
      }
    },
    select: {
      discordId: true,
      username: true
    }
  });

  const usernameById = new Map(users.map((user) => [user.discordId, user.username]));

  return grouped.map((entry) => ({
    discordId: entry.discordId,
    username: usernameById.get(entry.discordId) ?? entry.discordId,
    workouts: entry._count._all
  }));
}

export async function getWorkoutForShare(discordId: string, sessionId?: number) {
  const where = sessionId ? { id: sessionId, discordId } : { discordId };

  const session = await prisma.workoutSession.findFirst({
    where,
    orderBy: sessionId ? undefined : { sessionDate: "desc" },
    include: {
      plan: {
        select: {
          id: true,
          planName: true
        }
      },
      logs: {
        include: {
          exercise: {
            select: {
              name: true
            }
          }
        },
        orderBy: {
          id: "asc"
        }
      }
    }
  });

  if (!session) {
    return null;
  }

  const totalLoad = session.logs.reduce((acc, log) => acc + log.actualLoad * log.actualSets, 0);

  return {
    id: session.id,
    sessionDate: session.sessionDate,
    planName: session.plan?.planName ?? null,
    logs: session.logs,
    totalLoad
  };
}

export async function deleteWorkoutSession(discordId: string, sessionId: number) {
  const session = await prisma.workoutSession.findFirst({
    where: {
      id: sessionId,
      discordId
    },
    include: {
      plan: {
        select: {
          planName: true
        }
      },
      logs: {
        select: {
          id: true
        }
      }
    }
  });

  if (!session) {
    return {
      ok: false,
      reason: "not_found"
    } as const;
  }

  await prisma.workoutSession.delete({
    where: {
      id: session.id
    }
  });

  return {
    ok: true,
    sessionId: session.id,
    planName: session.plan?.planName ?? null,
    logsDeleted: session.logs.length
  } as const;
}
