import { db } from "@/lib/db";

const portalUserPublicSelect = {
  id: true,
  email: true,
  name: true,
  avatarUrl: true,
} as const;

export async function getPortalUserCreatedAt(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: { createdAt: true },
  });
}

export async function findUserPasswordHash(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });
}

export async function updatePortalUserProfile(
  userId: string,
  data: { name?: string; passwordHash?: string },
) {
  return db.user.update({
    where: { id: userId },
    data,
    select: portalUserPublicSelect,
  });
}

export async function updatePortalUserAvatarUrl(userId: string, avatarUrl: string | null) {
  return db.user.update({
    where: { id: userId },
    data: { avatarUrl },
    select: portalUserPublicSelect,
  });
}
