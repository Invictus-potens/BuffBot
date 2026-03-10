import { prisma } from "../db/prisma.js";

export async function ensureUser(discordId: string, username: string): Promise<void> {
  await prisma.user.upsert({
    where: { discordId },
    update: { username },
    create: {
      discordId,
      username,
      settings: {
        create: {
          preferredUnit: "kg",
          notificationsEnabled: true
        }
      }
    }
  });
}

export async function getPreferredUnit(discordId: string): Promise<"kg" | "lb"> {
  const settings = await prisma.userSettings.findUnique({
    where: { discordId },
    select: { preferredUnit: true }
  });

  return settings?.preferredUnit === "lb" ? "lb" : "kg";
}

export async function setPreferredUnit(discordId: string, unit: "kg" | "lb"): Promise<void> {
  await prisma.userSettings.upsert({
    where: { discordId },
    update: { preferredUnit: unit },
    create: {
      discordId,
      preferredUnit: unit,
      notificationsEnabled: true
    }
  });
}
